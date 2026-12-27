CREATE OR REPLACE FUNCTION public.crew_advance_ranked(p_battle uuid, p_wallet text, p_expected integer, p_state jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare s public.crew_ranked_sessions%rowtype; v_turn integer; v_winner text; v_p_hp numeric; v_r_hp numeric; v_result text; v_now timestamptz; v_week_start timestamptz;
begin
  select * into s from public.crew_ranked_sessions where battle_id=p_battle and wallet_address=p_wallet for update;
  if not found then raise exception 'Ranked match not found'; end if;
  if s.state->>'leagueExpired'='true' then raise exception 'Weekly ranked battle expired' using errcode='P0001'; end if;
  if s.finished_at is not null then return to_jsonb(s); end if;
  v_now := clock_timestamp();
  if extract(isodow from v_now at time zone 'Asia/Tokyo')=7 then
    raise exception 'Weekly ranked league is closed' using errcode='P0001';
  end if;
  v_week_start := date_trunc('week',v_now at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo';
  if s.started_at < v_week_start then raise exception 'Weekly ranked battle expired' using errcode='P0001'; end if;
  if s.turn > p_expected then return to_jsonb(s); end if;
  if s.turn <> p_expected then raise exception 'Turn mismatch'; end if;
  v_turn := (p_state->>'turn')::integer; v_winner := p_state->>'winner';
  v_p_hp := (p_state#>>'{player,hp}')::numeric; v_r_hp := (p_state#>>'{rival,hp}')::numeric;
  if v_turn is distinct from s.turn+1 or v_turn > 4 or v_p_hp is null or v_r_hp is null or v_p_hp not between 0 and 100 or v_r_hp not between 0 and 100 or (p_state#>>'{player,id}')::integer is distinct from s.player_teddy_id or (p_state#>>'{rival,id}')::integer is distinct from s.rival_teddy_id then raise exception 'Invalid next state'; end if;
  if v_winner is null and (v_turn=4 or v_p_hp=0 or v_r_hp=0) then raise exception 'Missing result'; end if;
  if v_winner is not null then
    if v_turn<>4 and v_p_hp<>0 and v_r_hp<>0 then raise exception 'Premature result'; end if;
    if v_winner is distinct from (case when v_p_hp>v_r_hp then 'player' when v_p_hp<v_r_hp then 'rival' else 'draw' end) then raise exception 'Invalid result'; end if;
    v_result := case v_winner when 'player' then 'win' when 'rival' then 'loss' else 'draw' end;
    insert into public.crew_battles(battle_id,wallet_address,player_token_id,player_teddy_id,rival_teddy_id,result,player_hp,rival_hp,rounds,finished_at) values(s.battle_id,s.wallet_address,s.player_token_id,s.player_teddy_id,s.rival_teddy_id,v_result,v_p_hp,v_r_hp,v_turn,v_now);
  end if;
  update public.crew_ranked_sessions set state=p_state,turn=v_turn,finished_at=case when v_winner is not null then v_now else null end where battle_id=s.battle_id returning * into s;
  return to_jsonb(s);
end $function$;

CREATE OR REPLACE FUNCTION public.crew_leaderboard(p_period text DEFAULT 'weekly'::text)
 RETURNS TABLE(rank bigint, token_id text, teddy_id integer, wins bigint, losses bigint, draws bigint, games bigint, total_hp numeric)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
with totals as (
 select b.player_token_id, min(b.player_teddy_id) as teddy_id,
 count(*) filter (where b.result='win') as wins,
 count(*) filter (where b.result='loss') as losses,
 count(*) filter (where b.result='draw') as draws,
 count(*) as games, sum(b.player_hp) as total_hp
 from public.crew_battles b
 where p_period='all' or (p_period='weekly' and b.finished_at >= (date_trunc('week', now() at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo')
      and b.finished_at < ((date_trunc('week', now() at time zone 'Asia/Tokyo') + interval '6 days') at time zone 'Asia/Tokyo'))
 group by b.player_token_id
)
select rank() over(order by t.wins desc, t.total_hp desc), t.player_token_id::text, t.teddy_id, t.wins, t.losses, t.draws, t.games, t.total_hp
from totals t
order by t.wins desc, t.total_hp desc, t.player_token_id
limit 100;
$function$;

CREATE OR REPLACE FUNCTION public.crew_start_ranked(p_wallet text, p_token bigint, p_teddy integer, p_rival integer, p_state jsonb, p_daily_cap integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  s public.crew_ranked_sessions%rowtype;
  v_now timestamptz;
  v_week_start timestamptz;
  v_day_start timestamptz;
  v_day_end timestamptz;
  v_wallet_teddy_cap constant integer := 5;
begin
  if p_daily_cap is null or p_daily_cap < 0 or p_daily_cap > 1000 then raise exception 'Invalid battle cap'; end if;
  -- Serialize starts per verified wallet as well as per NFT across wallets.
  perform pg_catalog.pg_advisory_xact_lock(58322,pg_catalog.hashtext(p_wallet));
  perform pg_catalog.pg_advisory_xact_lock(58321,p_token::integer);
  -- Check the actual clock after both locks, not the transaction start time.
  v_now := clock_timestamp();
  if extract(isodow from v_now at time zone 'Asia/Tokyo')=7 then
    raise exception 'Weekly ranked league is closed' using errcode='P0001';
  end if;
  v_week_start := date_trunc('week',v_now at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo';
  v_day_start := date_trunc('day',v_now at time zone 'UTC') at time zone 'UTC';
  v_day_end := v_day_start + interval '24 hours';
  -- A previous week's unfinished match cannot carry a score into a new league.
  -- Retain its full state and history; free only its open-session slot.
  update public.crew_ranked_sessions
     set state=jsonb_set(state,'{leagueExpired}','true'::jsonb,true), finished_at=v_now
   where wallet_address=p_wallet and player_token_id=p_token and finished_at is null
     and started_at < v_week_start;
  select * into s from public.crew_ranked_sessions where wallet_address=p_wallet and player_token_id=p_token and finished_at is null;
  if found then return to_jsonb(s); end if;
  if p_daily_cap > 0 and (select count(*) from public.crew_ranked_sessions where player_token_id=p_token and started_at >= v_day_start and started_at < v_day_end) >= p_daily_cap then raise exception 'Daily ranked battle limit reached' using errcode='P0001'; end if;
  -- The first ranked start reserves a Teddy slot for this UTC day.
  -- Already-used Teddys keep their remaining battles, even after all slots are filled.
  if not exists (
    select 1 from public.crew_ranked_sessions
    where wallet_address=p_wallet and player_token_id=p_token
      and started_at >= v_day_start and started_at < v_day_end
  ) and (
    select count(distinct player_token_id) from public.crew_ranked_sessions
    where wallet_address=p_wallet and started_at >= v_day_start and started_at < v_day_end
  ) >= v_wallet_teddy_cap then
    raise exception 'Daily ranked Teddy lineup limit reached' using errcode='P0001';
  end if;
  if (p_state->>'turn')::integer is distinct from 0 or p_state->>'winner' is not null or (p_state#>>'{player,id}')::integer is distinct from p_teddy or (p_state#>>'{rival,id}')::integer is distinct from p_rival then raise exception 'Invalid initial state'; end if;
  insert into public.crew_ranked_sessions(wallet_address,player_token_id,player_teddy_id,rival_teddy_id,state,started_at) values(p_wallet,p_token,p_teddy,p_rival,p_state,v_now) returning * into s;
  return to_jsonb(s);
end $function$;

CREATE OR REPLACE FUNCTION public.crew_wallet_leaderboard(p_period text DEFAULT 'weekly'::text)
 RETURNS TABLE(rank bigint, wallet_address text, wins bigint, losses bigint, draws bigint, games bigint, total_hp numeric)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  with totals as (
    select b.wallet_address,
      count(*) filter (where b.result='win') as wins,
      count(*) filter (where b.result='loss') as losses,
      count(*) filter (where b.result='draw') as draws,
      count(*) as games, sum(b.player_hp) as total_hp
    from public.crew_battles b
    where p_period='all' or (p_period='weekly'
      and b.finished_at >= (date_trunc('week', now() at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo')
      and b.finished_at < ((date_trunc('week', now() at time zone 'Asia/Tokyo') + interval '6 days') at time zone 'Asia/Tokyo'))
    group by b.wallet_address
  )
  select rank() over(order by t.wins desc,t.total_hp desc),t.wallet_address,t.wins,t.losses,t.draws,t.games,t.total_hp
  from totals t
  order by t.wins desc,t.total_hp desc,t.wallet_address
  limit 100;
$function$;
