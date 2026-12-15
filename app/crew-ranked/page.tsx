'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {supabase} from '@/lib/supabase';

const traits=[['aggression','Aggression'],['loyalty','Loyalty'],['style','Swagger'],['cuteness','Cuteness']] as const;
const boosts=[['pint','Dutch Courage'],['watch','Flash the Rolex'],['scarf','For the Firm'],['biscuit','Good Boy']] as const;
type Side={id:number;name:string;hp:number;used:string[];spent:string[];values?:Record<string,number>;revealed?:Record<string,number>};
type Round={turn:number;kind:string;trait:string;player:number;rival:number;winner:string};
type Battle={matchId:string;recorded:boolean;state:{player:Side;rival:Side;turn:number;winner:string|null;reason:string|null;history:Round[]}};
type Usage={teddysUsed:number;battlesStarted:number;walletTeddyCap:number;walletBattleCap:number;teddyBattleCap:number;resetsAt:string;lineup:{tokenId:number;teddyId:number;battlesStarted:number}[]};
const label=(key:string)=>traits.find(x=>x[0]===key)?.[1]||key;

async function ranked(body:Record<string,unknown>){
 const {data:{session}}=await supabase.auth.getSession();
 if(!session)throw Error('Sign in with your wallet first.');
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key||new URL(url).hostname!=='gomkziyezkocilqxpphj.supabase.co')throw Error('Ranked preview is not configured.');
 const response=await fetch(url.replace(/\/$/,'')+'/functions/v1/crew-ranked',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const result=await response.json();
 if(!response.ok)throw Error(result.error||'Ranked request failed.');
 return result;
}
function DailyCrew({usage,unavailable,busy,selectToken}:{usage:Usage|null;unavailable:boolean;busy:boolean;selectToken:(token:string)=>void}){
 if(!usage)return <section className="mt-4 rounded-lg border border-amber-400/30 bg-[#101722] px-4 py-3" aria-live="polite"><p className="font-black tracking-wide text-[#f7d17b]">TODAY&apos;S CREW</p><p className="mt-1 text-sm text-slate-300">{unavailable?'Allowance temporarily unavailable. The server still enforces both limits.':'Checking your daily allowance…'}</p></section>;
 return <section className="mt-4 rounded-lg border border-amber-400/30 bg-[#101722] p-4" aria-label="Daily ranked allowance">
   <div className="flex flex-wrap items-baseline justify-between gap-2">
     <h2 className="font-black tracking-wide text-[#f7d17b]">TODAY&apos;S CREW</h2>
     <p className="font-bold tabular-nums" aria-live="polite">{usage.teddysUsed} / {usage.walletTeddyCap} Teddys</p>
   </div>
   <div className="mt-2 flex gap-1.5" aria-hidden="true">{Array.from({length:usage.walletTeddyCap},(_,i)=><span key={i} className={'h-2 flex-1 rounded-full '+(i<usage.teddysUsed?'bg-[#f7d17b]':'bg-slate-700')}/>)}</div>
   <div className="mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm text-slate-300">
     <p aria-live="polite" className="tabular-nums">{usage.battlesStarted} / {usage.walletBattleCap} ranked battles started</p>
     <p title={usage.resetsAt}>Resets 00:00 UTC</p>
   </div>
   {usage.lineup.length>0&&<div className="mt-3 flex flex-wrap gap-2">{usage.lineup.map(t=><button key={t.tokenId} type="button" disabled={busy} onClick={()=>selectToken(String(t.tokenId))} aria-label={'Select Teddy #'+String(t.teddyId).padStart(4,'0')+', '+t.battlesStarted+' of '+usage.teddyBattleCap+' ranked starts from this wallet'} className="rounded border border-slate-600 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:border-[#f7d17b] disabled:opacity-50">#{String(t.teddyId).padStart(4,'0')}<span className="ml-1 text-[#f7d17b]">{t.battlesStarted}/{usage.teddyBattleCap}</span></button>)}</div>}
 </section>;
}

function RankedPreviewEnabled(){
 const [address,setAddress]=useState('');
 const [token,setToken]=useState('');
 const [battle,setBattle]=useState<Battle|null>(null);
 const [trait,setTrait]=useState('');
 const [boost,setBoost]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [usage,setUsage]=useState<Usage|null>(null);
 const [usageUnavailable,setUsageUnavailable]=useState(false);
 const [usageRefresh,setUsageRefresh]=useState(0);
 useEffect(()=>{
   if(!address){setUsage(null);setUsageUnavailable(false);return;}
   let active=true, sequence=0;
   const load=async()=>{
     const request=++sequence;
     try{
       const result:Usage=await ranked({action:'usage'});
       if(!result||!Array.isArray(result.lineup)||result.walletTeddyCap!==5||result.teddyBattleCap!==3||result.walletBattleCap!==15||
          !Number.isInteger(result.teddysUsed)||!Number.isInteger(result.battlesStarted)||!Number.isFinite(Date.parse(result.resetsAt)))throw Error('Invalid daily allowance');
       if(active&&request===sequence){setUsage(result);setUsageUnavailable(false);}
     }catch{if(active&&request===sequence){setUsage(null);setUsageUnavailable(true);}}
   };
   void load();
   const timer=window.setInterval(()=>{if(document.visibilityState==='visible')void load();},30000);
   const onFocus=()=>{if(document.visibilityState==='visible')void load();};
   window.addEventListener('focus',onFocus);document.addEventListener('visibilitychange',onFocus);
   return()=>{active=false;window.clearInterval(timer);window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onFocus);};
 },[address,usageRefresh]);
 const state=battle?.state;
 const action=async(fn:()=>Promise<void>)=>{if(busy)return;setBusy(true);setError('');try{await fn()}catch(e){setError(e instanceof Error?e.message:'Please retry.')}finally{setBusy(false)}};
 const connect=()=>action(async()=>{const {error}=await supabase.auth.signInWithWeb3({chain:'ethereum',statement:'Sign in to Teddy London Turf Wars ranked Crew battles. No transaction or gas fee.'});if(error)throw error;const result=await ranked({action:'identity'});setAddress(result.address);setBattle(null)});
 const start=()=>action(async()=>{if(!/^\d{1,4}$/.test(token)||Number(token)>1977)throw Error('Enter your NFT token ID (0–1977).');try{const result=await ranked({action:'start',token:Number(token)});setBattle(result);setTrait('');setBoost('')}finally{setUsageRefresh(n=>n+1)}});
 const lock=()=>action(async()=>{if(!battle||!state)return;const result=await ranked({action:'turn',matchId:battle.matchId,turn:state.turn,trait:trait||null,boost:boost||null});setBattle(result);setTrait('');setBoost('')});
 return <main className="min-h-screen bg-[#10141c] text-white p-5 sm:p-12">
 <div className="mx-auto max-w-4xl">
 <header className="mb-6 border-b border-amber-400/40 pb-5"><p className="text-sm font-bold tracking-widest text-[#f7d17b]">TEDDY LONDON · CREW</p><h1 className="text-5xl sm:text-6xl" style={{fontFamily:'var(--font-bangers),sans-serif'}}>RANKED BATTLE TEST</h1><p className="text-slate-300 text-sm mt-2">Technical preview · real ranked scores · 5 Teddys per wallet per UTC day · 3 battles per Teddy.</p><div className="mt-3 flex flex-wrap gap-4"><Link className="text-[#f7d17b] underline" href="/crew-league/rules">How to play</Link><Link className="text-[#f7d17b] underline" href="/crew-leaderboard">Crew leaderboard</Link></div></header>
 <div className="rounded-xl border border-slate-700 bg-[#151c28] p-5">
 {!address?<><p className="mb-4">Sign in with your Ethereum wallet to verify ownership. This is a message signature, not a transaction.</p><button disabled={busy} onClick={connect} className="rounded-lg bg-[#f7d17b] px-5 py-3 font-black text-black disabled:opacity-50">{busy?'Connecting…':'Sign in with wallet'}</button></>:<div className="flex flex-wrap justify-between items-center gap-3"><span className="text-emerald-400 font-bold">Verified wallet: {address.slice(0,6)}…{address.slice(-4)}</span><button className="underline" disabled={busy} onClick={()=>action(async()=>{await supabase.auth.signOut({scope:'local'});setAddress('');setBattle(null);setUsage(null);setUsageUnavailable(false)})}>Sign out</button></div>}
 {address&&(!state||state.winner!==null)&&<DailyCrew usage={usage} unavailable={usageUnavailable} busy={busy} selectToken={setToken}/>}
 {address&&(!state||state.winner!==null)&&<div className="mt-5"><label htmlFor="token" className="block font-bold mb-2">Owned Crew NFT token ID (not artwork number)</label><p className="mb-3 text-sm text-slate-300">Your first ranked battle with each Teddy locks it into today&apos;s lineup. Up to 15 ranked battles total. Resets at 00:00 UTC.</p><div className="flex flex-wrap gap-2"><input id="token" inputMode="numeric" value={token} onChange={e=>setToken(e.target.value)} className="min-w-0 rounded bg-[#0b1018] border border-slate-600 p-3 text-white" placeholder="e.g. 1291"/><button disabled={busy} onClick={start} className="bg-[#f7d17b] rounded px-4 py-3 text-black font-black disabled:opacity-50">Start / resume</button></div></div>}
 </div>
 {error&&<p role="alert" className="mt-4 border border-red-600 bg-red-950 rounded p-3">{error}</p>}
 {busy&&<p role="status" className="mt-4 text-[#f7d17b]">Checking with the ranked server…</p>}
 {state&&<section className="mt-5 space-y-4">
 <div className="grid grid-cols-2 gap-3">{[state.player,state.rival].map((s,i)=><div key={i} className="rounded-xl bg-[#151c28] border border-slate-700 p-4"><p className="text-xs tracking-widest uppercase text-slate-400">{i===0?'Your Teddy':'Rival'}</p><p className="font-black mt-1">{s.name}</p><p className={'text-3xl font-black '+(i===0?'text-emerald-400':'text-red-400')}>{s.hp} HP</p><progress className="w-full accent-amber-400" value={s.hp} max={100}/></div>)}</div>
 {state.winner===null?<div className="rounded-xl border border-slate-700 bg-[#151c28] p-5"><h2 className="font-black text-xl text-[#f7d17b]">Round {state.turn+1} · {state.turn%2===0?'Attack':'Defend'}</h2>
 <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">{traits.map(([key,name])=><button key={key} disabled={busy||state.player.used.includes(key)||state.turn%2===1} aria-pressed={trait===key} onClick={()=>setTrait(key)} className={'rounded border p-3 text-left disabled:opacity-40 '+(trait===key?'border-amber-300 bg-amber-400/20':'border-slate-600 bg-[#10141c]')}><span className="block text-sm">{name}</span><strong>{state.player.values?.[key]}</strong>{state.player.used.includes(key)&&<span className="block text-xs">Used</span>}</button>)}</div>
 <p className="mt-4 text-sm font-bold">Optional bonus</p><div className="flex flex-wrap gap-2 mt-2">{boosts.map(([key,name])=><button key={key} disabled={busy||state.player.spent.length>=2||state.player.spent.includes(key)} aria-pressed={boost===key} onClick={()=>setBoost(boost===key?'':key)} className={'rounded border p-2 text-sm disabled:opacity-40 '+(boost===key?'border-amber-300 bg-amber-400/20':'border-slate-600')}>{name}</button>)}</div>
 <button disabled={busy||(state.turn%2===0&&!trait)} onClick={lock} className="mt-5 w-full rounded-lg bg-[#f7d17b] p-3 font-black text-black disabled:opacity-40">LOCK IN</button>
 </div>:<div className="rounded-xl border border-amber-400 bg-[#151c28] p-5"><h2 className="text-3xl font-black text-[#f7d17b]">{state.winner==='player'?'LEGEND!':state.winner==='rival'?'YOU MUG!':'FAIR PLAY!'}</h2><p>{battle?.recorded?'Ranked result recorded.':'Result not confirmed.'} {state.reason}</p><Link className="inline-block mt-3 underline" href="/crew-leaderboard">View leaderboard</Link></div>}
 <div className="rounded-xl border border-slate-700 bg-[#151c28] p-4"><h3 className="font-bold">Round history</h3>{state.history.map(r=><div key={r.turn} className="flex flex-wrap justify-between border-t border-slate-700 py-2 mt-2"><span>{label(r.trait)} · {r.kind}</span><span>{r.player} vs {r.rival} · {r.winner}</span></div>)}</div>
 </section>}
 </div></main>
}

export default function RankedPreview(){
  if(process.env.NEXT_PUBLIC_CREW_RANKED_ENABLED === 'true') return <RankedPreviewEnabled />;
  return <main className="min-h-screen bg-[#10141c] text-white p-6 sm:p-12"><div className="mx-auto max-w-xl rounded-xl bg-[#151c28] border border-amber-400/40 p-8"><p className="text-[#f7d17b] font-black tracking-widest text-sm">TEDDY LONDON · CREW</p><h1 className="text-4xl mt-2 font-black">Ranked play is paused</h1><p className="mt-4 text-slate-300">We are investigating a wallet security warning. No wallet connection or signature is requested during this review.</p><p className="mt-4 text-sm text-slate-300">When ranked play returns: 5 Teddys per wallet per UTC day, 3 battles per Teddy. Practice remains unlimited.</p><div className="mt-6 flex flex-wrap items-center gap-3"><Link href="/crew-league/rules" className="rounded-lg bg-[#f7d17b] px-4 py-3 font-bold text-black">How to play</Link><Link href="/crew-league/leaderboard" className="rounded-lg border border-slate-500 px-4 py-3 font-bold text-white">View Crew leaderboard</Link></div></div></main>;
}
