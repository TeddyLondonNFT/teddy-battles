import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailyTurf, DEFAULT_TURF_ART, nextUtcMidnight, rotationIndex, rotationReady, CREWS, TURFS, crewForArtwork, homeAdvantage, withHomeBonus } from '../lib/dailyTurf.ts';

const start = Date.parse('2026-12-20T00:00:00Z');
const day = 86_400_000;
test('each UTC day advances once and all twenty territories cycle', () => {
  assert.equal(rotationIndex(start + day - 1, start, 20), 0);
  assert.equal(rotationIndex(start + day, start, 20), 1);
  assert.deepEqual(Array.from({length:20}, (_,i) => rotationIndex(start + i*day,start,20)),Array.from({length:20},(_,i)=>i));
  assert.equal(rotationIndex(start + 20*day,start,20),0);
  assert.equal(rotationIndex(start - 1,start,20),19);
  assert.equal(nextUtcMidnight(start-1),start);
});
test('launch stays inactive until all twenty unique and illustrated crews are ready', () => {
  const turfs=Array.from({length:20},(_,i)=>({id:String(i),crew:'Crew '+i,welcome:'Welcome',background:'/background',left:'/left',right:'/right'}));
  assert.equal(rotationReady(turfs,'2026-12-20'),true);
  assert.equal(rotationReady(turfs.slice(0,19),'2026-12-20'),false);
  assert.equal(rotationReady(turfs,null),false);
  assert.equal(rotationReady(turfs.map((t,i)=>i===1?{...t,crew:turfs[0].crew}:t),'2026-12-20'),false);
  assert.equal(rotationReady(turfs.map((t,i)=>i===1?{...t,left:undefined}:t),'2026-12-20'),false);
});
test('incomplete config preserves original artwork; preview is non-ranked', () => {
  const t=dailyTurf(start);
  assert.equal(t.live,false);
  assert.equal(t.preview,false);
  assert.equal(t.background,DEFAULT_TURF_ART.background);
  const p=dailyTurf(start,'northern-division');
  assert.equal(p.welcome,'Welcome to the North Side');
  assert.equal(p.preview,true);
  assert.equal(p.live,false);
  assert.equal(dailyTurf(start,'not-real').preview,false);
});
test('all 1,977 artwork numbers map to the verified twenty crew slots',()=>{
  assert.equal(CREWS.length,20);
  assert.equal(TURFS[0].id,'northern-division');
  assert.equal(crewForArtwork(4).id,'northern-division');
  assert.equal(crewForArtwork(24).id,'northern-division');
  assert.equal(crewForArtwork(1977).id,'kobe-independents');
  assert.equal(crewForArtwork(1978),undefined);
  const counts = Array(20).fill(0);
  for(let i=1;i<=1977;i++)counts[crewForArtwork(i).crewIndex]++;
  assert.deepEqual(counts,[...Array(17).fill(99),98,98,98]);
});
test('home advantage adds five to every stat, caps them, and does not mutate base data',()=>{
  const base={name:'Home Teddy',aggression:97,loyalty:40,style:100,cuteness:76};
  const preview=dailyTurf(start,'northern-division');
  const ranked={...preview,preview:false,live:true};
  assert.equal(homeAdvantage(4,preview),false);
  assert.deepEqual(withHomeBonus(base,4,preview),base);
  assert.deepEqual(withHomeBonus(base,4,preview,true),{...base,aggression:100,loyalty:45,cuteness:81});
  assert.deepEqual(withHomeBonus(base,24,ranked),{...base,aggression:100,loyalty:45,cuteness:81});
  assert.deepEqual(withHomeBonus(base,2,ranked),base);
  assert.equal(base.loyalty,40);
});
