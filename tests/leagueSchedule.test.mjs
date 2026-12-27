import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {leagueSchedule} from '../lib/leagueSchedule.ts';

const ms=Date.parse;
const opening=ms('2026-12-20T15:00:00Z');
const closing=ms('2026-12-26T15:00:00Z');
const next=ms('2026-12-27T15:00:00Z');
const week={isOpen:true,startsAt:opening,closesAt:closing,nextStartsAt:next};
test('open exactly at Monday 00:00 Japan time, including Saturday until midnight',()=>{
  assert.deepEqual(leagueSchedule(opening),week);
  assert.deepEqual(leagueSchedule(closing-1),week);
});
test('all Sunday is prize day, with the same completed week selected',()=>{
  for(const t of [closing,closing+12*3600000,next-1])assert.deepEqual(leagueSchedule(t),{...week,isOpen:false});
});
test('the next league automatically starts at Monday 00:00 JST',()=>{
  assert.deepEqual(leagueSchedule(next),{isOpen:true,startsAt:next,closesAt:next+6*86400000,nextStartsAt:next+7*86400000});
});
test('cycle repeats through New Year independently of local timezone',()=>{
  const s=leagueSchedule(ms('2027-01-02T15:00:00Z'));
  assert.equal(s.isOpen,false);
  assert.equal(s.nextStartsAt,ms('2027-01-03T15:00:00Z'));
});
test('ranked routes and sign-in use the shared weekly schedule; practice is unaffected',()=>{
  const route=readFileSync(new URL('../app/beta/route.ts',import.meta.url),'utf8');
  const api=readFileSync(new URL('../app/beta/ranked-api/route.ts',import.meta.url),'utf8');
  const sign=readFileSync(new URL('../app/beta/sign-in/CrewSignIn.tsx',import.meta.url),'utf8');
  const rules=readFileSync(new URL('../app/crew-league/rules/page.tsx',import.meta.url),'utf8');
  assert.match(route,/params.get\('mode'\)==='ranked'&&params.get\('view'\)!=='leaderboard'&&!league.isOpen/);
  assert.match(api,/\['usage','roster','start','turn','resume'\].*?!leagueSchedule\(\).isOpen/);
  assert.match(sign,/View final leaderboard/);
  assert.match(sign,/Next league starts Monday at 00:00 JST/);
  assert.match(rules,/Sunday is prize day/);
  assert.match(rules,/00:00 UTC/);
});
