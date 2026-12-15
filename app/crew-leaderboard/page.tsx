'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

type Period = 'weekly' | 'all';
type Row = { rank:number; wallet_address:string; wins:number; losses:number; draws:number; games:number; total_hp:number };

export default function CrewLeaderboard() {
  const [period,setPeriod] = useState<Period>('weekly');
  const [rows,setRows] = useState<Row[]>([]);
  const [status,setStatus] = useState<'loading'|'ready'|'error'>('loading');
  const [refresh,setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    async function load() {
      setStatus('loading');
      setRows([]);
      try {
        if (!url || !key || new URL(url).hostname !== 'gomkziyezkocilqxpphj.supabase.co') throw new Error('Leaderboard configuration missing');
        const response = await fetch(url.replace(/\/$/,'')+'/functions/v1/crew-leaderboard?group=wallet&period='+period,{headers:{Authorization:'Bearer '+key,apikey:key},signal:controller.signal});
        const result = await response.json();
        if(!response.ok || result.group!=='wallet' || !Array.isArray(result.rows) || result.rows.some((r:Row)=>!/^0x[0-9a-f]{40}$/.test(r.wallet_address))) throw new Error('Leaderboard unavailable');
        if(!controller.signal.aborted) {setRows(result.rows);setStatus('ready');}
      } catch {if(!controller.signal.aborted)setStatus('error');}
    }
    void load();
    return () => controller.abort();
  },[period,refresh]);

  return <main className="min-h-screen bg-[#10141c] text-white px-4 py-10 sm:py-16">
    <div className="mx-auto max-w-5xl">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#d1a64e]/40 pb-6">
        <div><p className="text-sm font-black tracking-[0.25em] text-[#e7b951]">TEDDY LONDON · TURF WARS</p>
          <h1 className="text-5xl sm:text-7xl mt-2" style={{fontFamily:'var(--font-bangers), sans-serif'}}>CREW LEADERBOARD</h1>
          <p className="mt-2 text-sm text-slate-300">One entry per wallet. Wins and total HP from all ranked Crew battles are combined. Practice battles do not count.</p></div>
        <div className="flex flex-wrap items-center gap-4"><Link href="/crew-ranked" className="rounded-lg bg-[#f7d17b] px-4 py-2 text-sm font-black text-black">Ranked play status</Link><Link href="/crew-league/rules" className="text-sm font-bold text-[#f7d17b] underline underline-offset-4">How to play</Link><Link href="/" className="text-sm text-slate-300 underline underline-offset-4">Back to Turf Wars</Link></div>
      </header>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-lg bg-[#1a2230] p-1">{(['weekly','all'] as const).map(p=><button key={p} type="button" aria-pressed={period===p} onClick={()=>setPeriod(p)} className={'rounded-md px-5 py-2 font-bold '+(p===period?'bg-[#f7d17b] text-[#151515]':'text-slate-300')}>{p==='weekly'?'This week':'All time'}</button>)}</div>
        <button type="button" onClick={()=>setRefresh(n=>n+1)} className="text-sm text-[#f7d17b] underline underline-offset-4">Refresh</button>
      </div>
      <section className="overflow-hidden rounded-xl border border-slate-700 bg-[#151c28]" aria-live="polite">
        {status==='loading'?<p className="p-16 text-center text-slate-300">Loading rankings…</p>:status==='error'?<div className="p-12 text-center"><p>Leaderboard temporarily unavailable.</p><button type="button" onClick={()=>setRefresh(n=>n+1)} className="mt-4 font-bold text-[#f7d17b]">Try again</button></div>:rows.length===0?<div className="p-16 text-center"><p className="text-2xl font-black text-[#f7d17b]">The streets are quiet.</p><p className="mt-2 text-slate-300">No ranked Crew battles recorded yet.</p></div>:<div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left tabular-nums"><thead className="bg-[#1f2938] text-xs uppercase tracking-wide text-slate-300"><tr>{['Rank','Wallet','Wins','Losses','Draws','Total HP'].map(t=><th key={t} scope="col" className="p-4">{t}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.wallet_address} className="border-t border-slate-700/60"><td className="p-4 text-lg font-black text-[#f7d17b]">#{r.rank}</td><th scope="row" className="p-4 font-bold"><a href={'https://basescan.org/address/'+r.wallet_address} target="_blank" rel="noopener noreferrer" title={r.wallet_address} aria-label={'View wallet '+r.wallet_address+' on BaseScan'} className="whitespace-nowrap text-[#f7d17b] underline decoration-[#f7d17b]/40 underline-offset-4">{r.wallet_address.slice(0,6)}…{r.wallet_address.slice(-4)}</a></th><td className="p-4 font-black text-emerald-400">{r.wins}</td><td className="p-4 text-slate-300">{r.losses}</td><td className="p-4 text-slate-300">{r.draws}</td><td className="p-4 font-bold text-[#f7d17b]">{Number(r.total_hp).toLocaleString(undefined,{maximumFractionDigits:2})}</td></tr>)}</tbody></table></div>}
      </section>
      <p className="mt-4 text-xs text-slate-400">Weekly rankings reset Mondays at 00:00 UTC. Showing up to 100 wallets.</p>
    </div>
  </main>;
}
