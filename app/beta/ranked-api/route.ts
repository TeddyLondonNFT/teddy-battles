import { leagueSchedule, LEAGUE_CLOSED } from '../../../lib/leagueSchedule';
const ORIGIN='https://play.teddylondon.xyz';
const COOKIE='crew_ranked_session';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
export const maxDuration=120;
const cookie=(token:string,age:number)=>COOKIE+'='+token+'; Path=/beta; Max-Age='+age+'; HttpOnly; Secure; SameSite=Strict';
const reply=(body:unknown,status=200,extra:Record<string,string>={})=>Response.json(body,{status,headers:{...headers,...extra}});
const validToken=(value:unknown):value is string=>typeof value==='string'&&value.length<7000&&/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value);
async function callRanked(token:string,body:unknown){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key||new URL(url).hostname!=='gomkziyezkocilqxpphj.supabase.co')throw Error('Ranked service configuration missing');
 const response=await fetch(url.replace(/\/$/,'')+'/functions/v1/crew-ranked',{method:'POST',headers:{Authorization:'Bearer '+token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(110000)});
 const data=await response.json();
 return {data,status:response.status,ok:response.ok};
}
export async function POST(request:Request){
 if(request.headers.get('Origin')!==ORIGIN)return reply({error:'Use the official Turf Wars website.'},403);
 let body;try{const raw=await request.text();if(raw.length>8192)return reply({error:'Invalid request'},400);body=JSON.parse(raw);if(!body||typeof body!=='object')throw Error()}catch{return reply({error:'Invalid request'},400)}
 try{
  if(body.action==='sign-out')return reply({ok:true},200,{'Set-Cookie':cookie('',0)});
  if(body.action==='sign-in'){
   if(!validToken(body.token))return reply({error:'Invalid wallet session'},401);
   const result=await callRanked(body.token,{action:'identity'});
   if(!result.ok||!/^0x[0-9a-f]{40}$/.test(result.data?.address||''))return reply({error:result.data?.error||'Wallet identity not verified'},result.status>=400?result.status:401);
   return reply({address:result.data.address},200,{'Set-Cookie':cookie(body.token,3600)});
  }
  if(!['identity','roster','usage','start','turn','resume','set-profile'].includes(body.action))return reply({error:'Unknown ranked action'},400);
  const token=request.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
  if(!validToken(token))return reply({error:'Sign in with your wallet to continue.'},401);
  if(['usage','roster','start','turn','resume'].includes(body.action)&&!leagueSchedule().isOpen)return reply({error:LEAGUE_CLOSED},423);
  const result=await callRanked(token,body);
  return reply(result.data,result.status,result.status===401?{'Set-Cookie':cookie('',0)}:{});
 }catch{return reply({error:'Ranked service temporarily unavailable. Please retry.'},503)}
}

