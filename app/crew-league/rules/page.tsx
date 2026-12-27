import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'How to Play — Turf Wars 2.0',
  description: 'Official Crew League battle mechanics, boosts, daily allowance and leaderboard rules.',
};

const assets = 'https://teddylondon.xyz/turf-wars-assets/assets/';
const displayFont = { fontFamily: 'var(--font-bangers), sans-serif' };
const panel = 'rounded-2xl border border-slate-700/80 bg-[#151d29] p-5 sm:p-7';
const boosts = [
  {icon:'🍺',name:'Dutch Courage',up:'Aggression',down:'Cuteness'},
  {icon:'⌚',name:'Flash the Rolex',up:'Swagger',down:'Loyalty'},
  {icon:'🧣',name:'For the Firm',up:'Loyalty',down:'Swagger'},
  {icon:'🦴',name:'Good Boy',up:'Cuteness',down:'Aggression'},
] as const;
const turnOrder = ['Attack','Defend','Attack','Defend'] as const;

export default function CrewRulesPage() {
  return (
    <main className="min-h-screen bg-[#0b111a] text-white">
      <header className="relative isolate overflow-hidden border-b border-[#f7d17b]/25 bg-[#101820]">
        <div aria-hidden="true" className="absolute inset-0 -z-20 bg-cover bg-center opacity-25" style={{backgroundImage:`url('${assets}turfwars_background.jpg')`}} />
        {/* Original Teddy London artwork, reused from the game. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={assets+'left-teddy.webp'} alt="" className="pointer-events-none absolute bottom-0 left-0 -z-10 hidden h-[260px] w-auto object-contain md:block lg:h-[300px]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={assets+'right-teddy.webp'} alt="" className="pointer-events-none absolute bottom-0 right-0 -z-10 hidden h-[260px] w-auto object-contain md:block lg:h-[300px]" />
        <div className="mx-auto max-w-3xl px-4 py-6 text-center sm:py-9">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assets+'turfwars_logo.webp'} alt="Turf Wars" className="mx-auto h-14 w-auto object-contain sm:h-20" />
          <h1 style={displayFont} className="mt-4 text-5xl leading-none text-[#f7d17b] drop-shadow-lg sm:text-7xl">HOW TO PLAY</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-200 sm:text-base">
            Pick your Teddy, outsmart your rival and finish with more HP.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link href="/play" className="rounded-lg bg-[#f7d17b] px-5 py-3 text-sm font-black uppercase text-[#151515] transition-colors hover:bg-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300">Play practice</Link>
            <Link href="/play?view=leaderboard" className="rounded-lg border border-slate-500 bg-[#101820]/90 px-5 py-3 text-sm font-bold transition-colors hover:border-[#f7d17b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300">Leaderboard</Link>
          </div>
          <nav aria-label="Rules sections" className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-bold text-[#f7d17b]">
            <a href="#battle" className="underline underline-offset-4">Battles</a>
            <a href="#boosts" className="underline underline-offset-4">Boosts</a>
            <a href="#ranked" className="underline underline-offset-4">Ranked rules</a>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-9">
        <section id="battle" className={panel}>
          <h2 style={displayFont} className="text-4xl leading-none text-[#f7d17b]">THE BATTLE</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">Each Teddy starts with 100 HP and has four traits: <strong>Aggression, Loyalty, Swagger and Cuteness.</strong> The rival&apos;s trait values are hidden until they are contested.</p>
          <ol className="mt-5 grid grid-cols-4 gap-1.5 sm:gap-3" aria-label="Turn order">
            {turnOrder.map((turn,i)=><li key={i} className={`min-w-0 rounded-lg border p-2 text-center sm:p-3 ${turn==='Attack'?'border-red-400/40 bg-red-950/40':'border-sky-400/40 bg-sky-950/40'}`}>
              <span className="block text-xs font-bold text-slate-300">Turn {i+1}</span>
              <span className={`mt-1 block text-sm font-black sm:text-lg ${turn==='Attack'?'text-red-300':'text-sky-300'}`}>{turn}</span>
            </li>)}
          </ol>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-red-400/30 bg-[#101722] p-4">
              <h3 className="font-black uppercase text-red-300">When attacking</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-200">Choose an unused trait, optionally select a boost, then lock in your attack. The higher trait value wins the exchange.</p>
            </div>
            <div className="rounded-xl border border-sky-400/30 bg-[#101722] p-4">
              <h3 className="font-black uppercase text-sky-300">When defending</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-200">The rival chooses the trait. Guess what they might use and decide whether to boost before defending.</p>
            </div>
          </div>
          <p className="mt-4 rounded-lg border border-[#f7d17b]/25 bg-[#f7d17b]/5 px-3 py-3 text-sm leading-relaxed text-slate-200"><strong className="text-[#f7d17b]">Choose wisely:</strong> Once a trait has been contested, it is used up for both Teddys. You cannot contest it a second time.</p>
        </section>

        <section className={panel} aria-labelledby="hp-heading">
          <h2 id="hp-heading" style={displayFont} className="text-4xl leading-none text-[#f7d17b]">DAMAGE &amp; HP</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">The difference between the contested trait scores is dealt as damage to the loser, limited to their remaining HP. The winner recovers half the damage dealt, up to 100 HP. Equal scores deal no damage.</p>
          <div className="mt-5 rounded-xl border border-slate-600 bg-[#101722] p-4">
            <p className="text-center text-xs font-bold uppercase tracking-wide text-slate-400">Example · Aggression</p>
            <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-5">
              <div className="min-w-0 rounded-lg border border-sky-400/50 bg-sky-950/30 p-3 sm:p-4">
                <p className="text-xs font-bold uppercase text-sky-300">Your Teddy</p>
                <p className="mt-1 text-3xl font-black tabular-nums text-white sm:text-4xl">80</p>
                <div className="mt-2 flex justify-between gap-1 text-xs"><span>HP</span><span className="font-bold text-emerald-300">80 → 90</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-700"><div className="h-full w-[90%] rounded-full bg-emerald-400"/></div>
                <p className="mt-2 text-xs font-bold text-emerald-300">+10 HP</p>
              </div>
              <span style={displayFont} className="text-2xl text-[#f7d17b] sm:text-3xl">VS</span>
              <div className="min-w-0 rounded-lg border border-red-400/50 bg-red-950/30 p-3 sm:p-4">
                <p className="text-xs font-bold uppercase text-red-300">Rival</p>
                <p className="mt-1 text-3xl font-black tabular-nums text-white sm:text-4xl">60</p>
                <div className="mt-2 flex justify-between gap-1 text-xs"><span>HP</span><span className="font-bold text-red-300">100 → 80</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-700"><div className="h-full w-[80%] rounded-full bg-red-400"/></div>
                <p className="mt-2 text-xs font-bold text-red-300">−20 HP</p>
              </div>
            </div>
            <p className="mt-3 text-center text-sm font-bold text-slate-200">You win the exchange by 20 points.</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div><h3 className="font-bold text-emerald-300">Knockout</h3><p className="mt-1 text-sm leading-relaxed text-slate-300">Reduce the rival to 0 HP and win immediately.</p></div>
            <div><h3 className="font-bold text-[#f7d17b]">Decision</h3><p className="mt-1 text-sm leading-relaxed text-slate-300">After four turns, the Teddy with the most HP wins.</p></div>
            <div><h3 className="font-bold text-slate-200">Draw</h3><p className="mt-1 text-sm leading-relaxed text-slate-300">If both Teddys finish on equal HP, the match is a draw.</p></div>
          </div>
        </section>

        <section id="boosts" className={panel}>
          <h2 style={displayFont} className="text-4xl leading-none text-[#f7d17b]">USE YOUR BOOSTS</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">You can use up to two different boosts per battle, one per turn. Each boost adds 20 points to one trait and subtracts 10 from another. Changes last for the rest of the match, within the 0–100 trait range.</p>
          <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
            {boosts.map(boost=><div key={boost.name} className="flex items-center gap-3 rounded-xl border border-slate-600 bg-[#101722] p-3.5">
              <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-2xl">{boost.icon}</span>
              <div className="min-w-0"><h3 className="font-black">{boost.name}</h3><p className="mt-1 text-sm font-bold text-emerald-300">+20 {boost.up}</p><p className="text-sm font-bold text-red-300">−10 {boost.down}</p></div>
            </div>)}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-300"><strong className="text-[#f7d17b]">Tip:</strong> Save a boost for defence or the final trait. A boost can turn a close exchange in your favour.</p>
        </section>

        <section id="ranked" className={panel}>
          <h2 style={displayFont} className="text-4xl leading-none text-[#f7d17b]">RANKED CREW RULES</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">Ranked battles require a verified wallet holding a Crew NFT. Select a Teddy you own and play for your wallet&apos;s leaderboard position.</p>
          <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            {[[5,'Teddys per wallet'],[3,'Battles per Teddy'],[15,'Max battles per wallet']].map(([number,label])=><div key={label} className="min-w-0 rounded-xl border border-[#f7d17b]/30 bg-[#101722] px-2 py-3 text-center sm:p-4"><p style={displayFont} className="text-4xl leading-none text-[#f7d17b] sm:text-5xl">{number}</p><p className="mt-2 text-xs leading-snug text-slate-200 sm:text-sm">{label}</p></div>)}
          </div>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
            <li className="flex gap-2"><span className="text-[#f7d17b]" aria-hidden="true">•</span><span>Starting a ranked battle locks that Teddy into your daily Crew and uses one battle. Unfinished battles can be resumed within the same league week without using a new battle.</span></li>
            <li className="flex gap-2"><span className="text-[#f7d17b]" aria-hidden="true">•</span><span>Daily allowances reset at <strong>00:00 UTC</strong>. The three-battle limit follows the NFT even if it changes owners.</span></li>
            <li className="flex gap-2"><span className="text-[#f7d17b]" aria-hidden="true">•</span><span>One leaderboard entry per wallet. All completed ranked battles count towards total wins and accumulated HP. The leaderboard is ordered by wins, then total HP.</span></li>
            <li className="flex gap-2"><span className="text-[#f7d17b]" aria-hidden="true">•</span><span>The weekly league opens Monday at 00:00 Japan time (JST) and closes Saturday at midnight (Sunday 00:00 JST). Sunday is prize day: ranked battles are closed and final rankings remain visible. Only battles completed before the weekly cutoff count; unfinished battles expire without a result. The next week starts with a fresh leaderboard. A wallet may receive at most one weekly prize.</span></li>
          </ul>
          <div className="mt-5 rounded-xl border border-sky-400/30 bg-sky-950/30 p-4">
            <h3 className="font-black text-sky-200">Practice mode</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-200">Play as often as you like with demonstration stats. Practice uses no wallet, consumes no ranked allowance and never affects the leaderboard.</p>
          </div>
          <Link href="/" className="mt-4 inline-block text-sm font-bold text-[#f7d17b] underline underline-offset-4">Enter ranked Crew League</Link>
        </section>

        <div className="flex flex-wrap justify-center gap-3 pb-2">
          <Link href="/play" className="rounded-lg bg-[#f7d17b] px-6 py-3 font-black uppercase text-[#151515] hover:bg-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300">Choose your Teddy</Link>
          <Link href="/play?view=leaderboard" className="rounded-lg border border-slate-500 px-6 py-3 font-bold hover:border-[#f7d17b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300">Leaderboard</Link>
        </div>
        <footer className="text-center text-xs text-slate-400">TEDDY LONDON · TURF WARS 2.0</footer>
      </div>
    </main>
  );
}

