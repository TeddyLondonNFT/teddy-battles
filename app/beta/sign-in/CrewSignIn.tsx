'use client';
import {useEffect,useRef,useState} from 'react';
import {createClient} from '@supabase/supabase-js';
import Link from 'next/link';
import { DEFAULT_TURF_ART, type DailyTurf } from '../../../lib/dailyTurf';
import TestWeekPrizes from './TestWeekPrizes';
import { type LeagueSchedule } from '../../../lib/leagueSchedule';

import { injectedProviders, injectedWalletName, MOBILE_WALLET_LINKS, type Provider } from '../../../lib/walletDiscovery';
type Choice={name:string;provider:Provider};
function walletPriority(choice:Choice){return choice.provider.isCoinbaseWallet||choice.provider.isCoinbaseBrowser||/coinbase/i.test(choice.name)?0:1;}
const ORIGIN='https://play.teddylondon.xyz';
// Keep the already allowlisted, same-origin SIWE URI during wallet verification.
const SIGN_IN_URL=ORIGIN+'/beta/sign-in';
const HOME_URL=ORIGIN+'/';
const isSignInPath=(path:string)=>path==='/'||/^\/beta\/sign-in\/?$/.test(path);
const STATEMENT='Sign in to Teddy London Turf Wars ranked Crew battles. No transaction, NFT approval or gas fee.';
function checkedWallet(p:Provider){
 return {request:async (args:{method:string;params?:unknown[]})=>{
   if(['eth_requestAccounts','eth_accounts','eth_chainId'].includes(args.method))return p.request(args);
   if(args.method!=='personal_sign')throw Error('Unexpected wallet request blocked.');
   const raw=args.params?.[0];
   if(typeof raw!=='string')throw Error('Invalid sign-in message.');
   let message=raw;
   if(/^0x[0-9a-f]+$/i.test(raw)){const bytes=Uint8Array.from(raw.slice(2).match(/.{2}/g)||[],s=>parseInt(s,16));message=new TextDecoder().decode(bytes);}
   if(!message.startsWith('play.teddylondon.xyz wants you to sign in with your Ethereum account:')||!message.includes(STATEMENT)||!message.split(/\r?\n/).includes('URI: '+SIGN_IN_URL))throw Error('Unexpected sign-in message blocked.');
   return p.request(args);
 }};
}
// Cached images can be complete before React's onLoad handler attaches.
function readyWelcomeCharacter(img:HTMLImageElement|null){
 if(img?.complete&&img.naturalWidth)img.dataset.characterReady='true';
}
export default function CrewSignIn({initialTurf,initialLeague}:{initialTurf:DailyTurf;initialLeague:LeagueSchedule}){
 const [choices,setChoices]=useState<Choice[]>([]),[chosen,setChosen]=useState<Provider|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[official,setOfficial]=useState(false),[ready,setReady]=useState(false);
 const selected=choices.find(c=>c.provider===chosen)??choices[0];
 const walletDiscovery=useRef<(()=>void)|null>(null);
 const [walletHelp,setWalletHelp]=useState('');
 async function copyGameLink(){
   try{await navigator.clipboard.writeText(HOME_URL);setWalletHelp('Game link copied. Paste it into your wallet’s browser.')}
   catch{setWalletHelp('Enter play.teddylondon.xyz in your wallet’s browser.')}
 }
 const [turf,setTurf]=useState<DailyTurf>(initialTurf);
 const [league,setLeague]=useState<LeagueSchedule>(initialLeague);
 const [countdown,setCountdown]=useState('');
 const welcomeAudio=useRef<HTMLAudioElement|null>(null);
 const welcomePlayed=useRef(false);
 const [welcomeError,setWelcomeError]=useState('');
 function playWelcome(replay=false){
   const audio=welcomeAudio.current;
   if(!audio||(!replay&&welcomePlayed.current))return;
   if(replay)audio.currentTime=0;
   void audio.play().then(()=>{welcomePlayed.current=true;setWelcomeError('')}).catch(()=>{
     if(replay)setWelcomeError('Tap to try the welcome audio again.');
   });
 }
 useEffect(()=>{
   if(!turf?.voice)return;
   welcomePlayed.current=false;
   setWelcomeError('');
   const audio=new Audio(turf.voice);
   audio.preload='auto';
   welcomeAudio.current=audio;
   // Autoplay where permitted; the replay button and wallet click cover browsers
   // that require a direct user gesture before playing audio.
   void audio.play().then(()=>{if(welcomeAudio.current===audio)welcomePlayed.current=true}).catch(()=>{});
   return()=>{audio.pause();if(welcomeAudio.current===audio)welcomeAudio.current=null};
 },[turf?.voice]);
 useEffect(()=>{
   let cancelled=false;
   const preview=location.origin===ORIGIN?null:new URLSearchParams(location.search).get('preview');
   const path='/beta?view=turf-state'+(preview?'&preview='+encodeURIComponent(preview):'');
   async function load(){
     try{
       const response=await fetch(path,{cache:'no-store'});
       if(!response.ok)return;
       const data:DailyTurf & {league?:LeagueSchedule}=await response.json();
       if(!cancelled){setTurf(data);if(typeof data.league?.isOpen==="boolean")setLeague(data.league);}
     }catch{/* Original artwork is the fallback. */}
   }
   void load();
   const poll=window.setInterval(load,60000);
   return()=>{cancelled=true;window.clearInterval(poll)};
 },[]);
 useEffect(()=>{
   if(!turf?.live)return;
   function update(){
     const s=Math.max(0,Math.ceil(((turf?.nextChange??0)-Date.now())/1000));
     setCountdown([Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,'0')).join(':'));
   }
   update();const timer=window.setInterval(update,1000);
   return()=>window.clearInterval(timer);
 },[turf]);
 useEffect(()=>{
   const onOfficialPage=location.origin===ORIGIN&&isSignInPath(location.pathname);
   setOfficial(onOfficialPage);
   if(onOfficialPage){const clean=location.pathname==='/'?HOME_URL:SIGN_IN_URL;if(location.href!==clean)history.replaceState(history.state,'',clean);}
   const add=(provider:Provider,name:string)=>{if(typeof provider?.request!=='function')return;setChoices(old=>old.some(c=>c.provider===provider)?old:[...old,{provider,name:name.slice(0,80)}].sort((a,b)=>walletPriority(a)-walletPriority(b)))};
   const announce=(e:Event)=>{const d=(e as CustomEvent).detail;if(d?.provider&&d?.info?.name)add(d.provider,String(d.info.name))};
   const discover=()=>{
     window.dispatchEvent(new Event('eip6963:requestProvider'));
     try{
       const eth=(window as unknown as {ethereum?:Provider}).ethereum;
       injectedProviders(eth).forEach(p=>add(p,injectedWalletName(p)));
     }catch{/* An unavailable wallet must not block the app-link fallback. */}
     setReady(true);
   };
   const visible=()=>{if(document.visibilityState==='visible')discover()};
   walletDiscovery.current=discover;
   window.addEventListener('eip6963:announceProvider',announce);
   window.addEventListener('ethereum#initialized',discover);
   window.addEventListener('focus',discover);
   window.addEventListener('pageshow',discover);
   document.addEventListener('visibilitychange',visible);
   discover();
   // Mobile wallet webviews sometimes inject the provider well after page load.
   const poll=window.setInterval(discover,500);
   const stop=window.setTimeout(()=>window.clearInterval(poll),10000);
   return()=>{
     window.clearInterval(poll);window.clearTimeout(stop);walletDiscovery.current=null;
     window.removeEventListener('eip6963:announceProvider',announce);
     window.removeEventListener('ethereum#initialized',discover);
     window.removeEventListener('focus',discover);
     window.removeEventListener('pageshow',discover);
     document.removeEventListener('visibilitychange',visible);
   };
 },[]);
 async function signIn(){
   if(busy||!official||!selected||!league.isOpen)return;
   playWelcome();
   setBusy(true);setError('');
   const entryUrl=location.pathname==='/'?HOME_URL:SIGN_IN_URL;
   try{
     if(location.origin!==ORIGIN||!isSignInPath(location.pathname))throw Error('Open the official Crew League sign-in page.');
     if(location.href!==SIGN_IN_URL)history.replaceState(history.state,'',SIGN_IN_URL);
     const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
     if(!url||!key||new URL(url).hostname!=='gomkziyezkocilqxpphj.supabase.co')throw Error('Ranked sign-in is not configured.');
     const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
     const {data,error:authError}=await client.auth.signInWithWeb3({chain:'ethereum',statement:STATEMENT,wallet:checkedWallet(selected.provider) as any,options:{url:SIGN_IN_URL}});
     if(authError)throw authError;
     if(!data.session)throw Error('No verified wallet session returned.');
     const r=await fetch('/beta/ranked-api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'sign-in',token:data.session.access_token})});
     const result=await r.json();
     if(!r.ok)throw Error(result.error||'Ranked sign-in could not be verified.');
     location.assign('/play?mode=ranked');
   }catch(e){if(location.origin===ORIGIN&&location.href!==entryUrl)history.replaceState(history.state,'',entryUrl);setError(e instanceof Error?e.message:'Wallet sign-in was not completed.');setBusy(false)}
 }
 return <main data-turf-custom={turf.left.startsWith('/turfs/')&&turf.right.startsWith('/turfs/')?'true':'false'} data-turf-id={turf.id} className="turf-welcome min-h-screen relative isolate overflow-hidden px-4 py-6 sm:py-10 text-white bg-[#08121d]" style={{backgroundImage:`linear-gradient(#07121d33,#07121d59),url("${turf?.background??DEFAULT_TURF_ART.background}")`,backgroundSize:'cover',backgroundPosition:'center'}}>
  <style>{`
   .turf-welcome .welcome-characters{display:contents;pointer-events:none}
   .turf-welcome .welcome-character{position:absolute;bottom:0;width:min(27vw,470px);height:auto;max-height:74vh;object-fit:contain;object-position:bottom;pointer-events:none;filter:drop-shadow(0 5px 12px #0008)}
   .turf-welcome .welcome-left{left:0;animation:welcome-in-left .8s cubic-bezier(.16,1,.3,1) both}
   .turf-welcome .welcome-right{right:0;animation:welcome-in-right .8s cubic-bezier(.16,1,.3,1) .12s both}
   @keyframes welcome-in-left{from{transform:translateX(-110%)}}
   @keyframes welcome-in-right{from{transform:translateX(110%)}}
   .turf-welcome[data-turf-custom="true"] .welcome-character{width:min(35.1vw,610px);max-height:84vh}
   .turf-welcome[data-turf-custom="true"][data-turf-id="south-side-union"] .welcome-left,.turf-welcome[data-turf-custom="true"][data-turf-id="midlands-collective"] .welcome-right{width:min(42.1vw,732px)}
   @media(max-width:767px){
    /* Ground the short mobile intro on the viewport, not the scrolling page. */
    .turf-welcome .welcome-characters{display:block;position:fixed;inset:0;z-index:20;overflow:hidden;pointer-events:none}
    .turf-welcome .welcome-character{top:auto;bottom:0;width:clamp(126px,41vw,234px);max-height:44vh;max-height:44dvh;opacity:0;animation:none}
    .turf-welcome[data-turf-custom="true"] .welcome-character{width:clamp(142px,45vw,270px);max-height:44vh;max-height:44dvh}
    .turf-welcome[data-turf-custom="true"][data-turf-id="south-side-union"] .welcome-left,.turf-welcome[data-turf-custom="true"][data-turf-id="midlands-collective"] .welcome-right{width:clamp(160px,49vw,290px)}
    .turf-welcome .welcome-left[data-character-ready="true"]{animation:welcome-mobile-left 2.8s ease-in-out both}
    .turf-welcome .welcome-right[data-character-ready="true"]{animation:welcome-mobile-right 2.8s ease-in-out .12s both}
    @keyframes welcome-mobile-left{0%,100%{transform:translateX(-115%);opacity:0}28%,62%{transform:translateX(0);opacity:1}}
    @keyframes welcome-mobile-right{0%,100%{transform:translateX(115%);opacity:0}28%,62%{transform:translateX(0);opacity:1}}
   }
   @media(prefers-reduced-motion:reduce){
    .turf-welcome .welcome-character{animation:none}
   }
   @media(max-width:767px) and (prefers-reduced-motion:reduce){
    .turf-welcome .welcome-characters{display:none}
   }
  `}</style>
  <div className="welcome-characters" aria-hidden="true">
   <img key={'left-'+(turf?.id??'default')} src={turf?.left??DEFAULT_TURF_ART.left} alt="" ref={readyWelcomeCharacter} onLoad={e=>readyWelcomeCharacter(e.currentTarget)} className="welcome-character welcome-left"/>
   <img key={'right-'+(turf?.id??'default')} src={turf?.right??DEFAULT_TURF_ART.right} alt="" ref={readyWelcomeCharacter} onLoad={e=>readyWelcomeCharacter(e.currentTarget)} className="welcome-character welcome-right"/>
  </div>
  <div className="relative z-10 mx-auto max-w-lg"><img src="https://teddylondon.xyz/turf-wars-assets/assets/turfwars_logo.webp" alt="Turf Wars" className="mx-auto mb-5 w-64 max-w-[65%]" />
   <section className="rounded-2xl border border-slate-600 bg-[#101a28ee] p-5 sm:p-7">
    <h1 className="text-center text-3xl font-black uppercase text-[#f8d479]">{turf?.welcome??'Welcome to Turf Wars'}</h1>
    {turf?.live&&<p className="mt-2 text-center text-sm text-[#f8d479]">Next turf in {countdown||'…'}</p>}
    {turf?.preview&&<p className="mt-2 text-center text-xs text-[#f8d479]">Turf preview{!turf.assetsReady?' · Artwork pending':''}</p>}
    {turf?.voice&&<button className="mx-auto mt-2 block text-sm text-[#f8d479] underline" type="button" onClick={()=>playWelcome(true)}>Play welcome</button>}
    {welcomeError&&<p role="status" className="mt-1 text-center text-xs text-slate-300">{welcomeError}</p>}
    {!league.isOpen?<div className="mt-5 text-center" role="status">
      <h2 className="text-2xl font-black uppercase text-[#f8d479]">Prize day</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-200">Ranked battles are closed for Sunday. The final results are in!</p>
      <p className="mt-2 text-sm font-bold text-[#f8d479]">Next league starts Monday at 00:00 JST.</p>
      <Link href="/play?view=leaderboard" className="mt-5 block rounded-lg bg-[#f7d17b] p-3 font-black text-black">View final leaderboard</Link>
      <Link href="/play" className="mt-3 block rounded-lg border border-[#f7d17b] bg-[#0b1420] p-3 font-black text-[#f8d479]">Play practice</Link>
    </div>:<>
    <p className="mt-2 text-center font-bold text-slate-300">Ranked beta · verify your wallet</p>
    <p className="mt-2 text-center text-xs text-[#f8d479]">League closes Saturday at midnight (JST) · Sunday prize day</p>
    <p className="mt-5 text-sm leading-relaxed text-slate-200">Sign one plain sign-in message to prove you own your wallet. No transaction, token approval, transfer or gas fee. Ranked battles will count towards the leaderboard and daily allowance.</p>
    {choices.length>1&&<label className="mt-4 block text-sm font-bold">Choose wallet<select className="mt-2 block w-full rounded-md border border-slate-600 bg-[#0b1420] p-3" value={selected?choices.indexOf(selected):0} disabled={busy} onChange={e=>setChosen(choices[Number(e.target.value)]?.provider??null)}>{choices.map((c,i)=><option value={i} key={i}>{c.name}</option>)}</select></label>}
    {ready&&official&&!selected?<div className="mt-5" aria-label="Open in your wallet">
      <p role="status" className="mb-3 text-sm text-slate-200">No wallet detected. On mobile, open Turf Wars in your wallet app to sign in.</p>
      <div className="grid gap-2">
       <a href={MOBILE_WALLET_LINKS.coinbase} className="block rounded-lg bg-[#f7d17b] p-3 text-center font-black text-black">Open Base / Coinbase Wallet</a>
       <a href={MOBILE_WALLET_LINKS.metamask} className="block rounded-lg border border-[#f7d17b] bg-[#0b1420] p-3 text-center font-black text-[#f8d479]">Open MetaMask</a>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-slate-300">If X or another in-app browser blocks the link, open it in Chrome or Safari, or paste the game address into your wallet’s built-in browser. On desktop, enable your wallet extension.</p>
      <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-[#f8d479]">
       <button type="button" onClick={copyGameLink} className="underline">Copy game link</button>
       <button type="button" onClick={()=>{walletDiscovery.current?.();setWalletHelp('Checked again. If no wallet appears, use your wallet’s built-in browser.')}} className="underline">Check again</button>
      </div>
      {walletHelp&&<p role="status" className="mt-2 text-center text-xs text-slate-300">{walletHelp}</p>}
    </div>:<>
     <button type="button" disabled={!ready||!official||!selected||busy} onClick={signIn} className="mt-5 w-full rounded-lg bg-[#f7d17b] p-3 font-black text-black disabled:opacity-50">{!ready?'Checking for wallet…':busy?'Waiting for wallet / verifying…':'Sign in with '+(selected?.name||'wallet')}</button>
     <div role="status" className="mt-4 text-sm text-slate-300">{!ready?null:!official?'Ranked sign-in is only available on the official play.teddylondon.xyz domain.':error?<span className="text-red-300">{error} If you saw a warning, do not continue.</span>:busy?'Check your wallet and review the sign-in message.':null}</div>
    </>}
    </>}
   </section><nav className="mt-5 flex flex-wrap justify-center gap-4 text-sm text-[#f8d479]">{league.isOpen&&<><Link href="/play">Practice</Link><Link href="/play?view=leaderboard">Leaderboard</Link></>}<Link href="/crew-league/rules">How to play</Link><Link href="/leagues">Classic leagues</Link></nav>
   <TestWeekPrizes/>
  </div>
 </main>
}


