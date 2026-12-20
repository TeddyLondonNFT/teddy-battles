import { TEST_WEEK_PRIZES, TEST_WEEK_PRIZE_TITLE, TEST_WEEK_BONUS_COPY } from '../../../lib/testWeekPrizes';

export default function TestWeekPrizes(){
 return <section className="test-week-prizes" aria-labelledby="test-week-prize-title">
  <style>{`
   .test-week-prizes{margin-top:16px;padding:10px 14px 12px;background:linear-gradient(140deg,#142030f7,#0c1622fa);border:1px solid #718399a6;border-radius:12px;box-shadow:0 5px 18px #0005;text-align:center}
   .test-week-prizes h2{font-size:21px;line-height:1.2;font-weight:900;letter-spacing:.025em;color:#ffd67c;margin:0 0 10px;text-shadow:0 2px 3px #000}
   .test-week-prizes .prize-groups{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
   .test-week-prizes .prize-group{min-width:0;grid-column:span 1;--prize-accent:#e1ae80}
   .test-week-prizes .prize-group[data-tone="gold"]{grid-column:span 3;--prize-accent:#ffd67c}
   .test-week-prizes .prize-group[data-tone="silver"]{grid-column:span 2;--prize-accent:#d6e2f0}
   .test-week-prizes .prize-group h3{display:flex;align-items:center;justify-content:center;gap:4px;margin:0 0 6px;color:var(--prize-accent);font-size:11px;line-height:14px;font-weight:900;white-space:nowrap}
   .test-week-prizes .prize-group:not([data-tone="bronze"]) h3::before,.test-week-prizes .prize-group:not([data-tone="bronze"]) h3::after{content:"";height:1px;background:var(--prize-accent);opacity:.65;flex:1}
   .test-week-prizes .prize-artworks{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}
   .test-week-prizes .prize-artworks img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:contain;border:1.5px solid var(--prize-accent);border-radius:5px;background:#09131e;box-shadow:0 3px 8px #0006}
   .test-week-prizes .prize-bonus{border-top:1px solid #c9d7df2b;padding-top:9px;margin:10px 0 0;color:#ffd67c;font-size:12px;line-height:1.3;font-weight:800;letter-spacing:.025em}
   @media(max-width:450px){
    .test-week-prizes{padding:12px}
    .test-week-prizes .prize-groups{row-gap:12px}
    .test-week-prizes .prize-group[data-tone="gold"]{grid-column:span 6}
    .test-week-prizes .prize-group[data-tone="silver"]{grid-column:span 4}
    .test-week-prizes .prize-group[data-tone="bronze"]{grid-column:span 2}
   }
  `}</style>
  <h2 id="test-week-prize-title">{TEST_WEEK_PRIZE_TITLE}</h2>
  <div className="prize-groups">
    {TEST_WEEK_PRIZES.map(group=><section key={group.place} className="prize-group" data-tone={group.tone} aria-label={group.place+' — '+group.teddys.length+' Teddys'}>
      <h3>{group.place}</h3>
      <div className="prize-artworks">{group.teddys.map(teddy=><img key={teddy.src} src={teddy.src} alt={teddy.alt} width={160} height={160}/>)}</div>
    </section>)}
  </div>
  <p className="prize-bonus">{TEST_WEEK_BONUS_COPY}</p>
 </section>
}
