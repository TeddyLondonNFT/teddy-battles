import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailyTurf, resolveTurf, DEFAULT_TURF_ART, nextUtcMidnight, rotationIndex, rotationReady, CREWS, TURFS, TURF_ORDER, ROTATION_START, crewForArtwork, homeAdvantage, withHomeBonus } from '../lib/dailyTurf.ts';
import { existsSync, readFileSync } from 'node:fs';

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
  const turfs=Array.from({length:20},(_,i)=>({id:String(i),crew:'Crew '+i,welcome:'Welcome',background:'/background',left:'/left',right:'/right',voice:'/welcome.mp3'}));
  assert.equal(rotationReady(turfs,'2026-12-20'),true);
  assert.equal(rotationReady(turfs.slice(0,19),'2026-12-20'),false);
  assert.equal(rotationReady(turfs,null),false);
  assert.equal(rotationReady(turfs.map((t,i)=>i===1?{...t,crew:turfs[0].crew}:t),'2026-12-20'),false);
  assert.equal(rotationReady(turfs.map((t,i)=>i===1?{...t,left:undefined}:t),'2026-12-20'),false);
  assert.equal(rotationReady(turfs.map((t,i)=>i===1?{...t,voice:undefined}:t),'2026-12-20'),false);
  assert.equal(rotationReady(turfs,'2026-02-30'),false);
  assert.equal(rotationReady(TURFS,'2026-12-20'),true);
});
test('incomplete config preserves original artwork; preview is non-ranked', () => {
  const t=resolveTurf(start,null,null);
  assert.equal(t.live,false);
  assert.equal(t.preview,false);
  assert.equal(t.background,DEFAULT_TURF_ART.background);
  const p=dailyTurf(start,'northern-division');
  assert.equal(p.welcome,'Welcome to the North Side');
  assert.equal(p.preview,true);
  assert.equal(p.live,false);
  assert.equal(dailyTurf(start,'not-real').preview,false);
});
test('approved launch date starts in South Side, followed by Brooklyn',()=>{
  assert.equal(ROTATION_START,'2026-12-20');
  const launch=Date.parse(ROTATION_START+'T00:00:00Z');
  assert.equal(dailyTurf(launch-1).live,false);
  assert.equal(dailyTurf(launch).id,'south-side-union');
  assert.equal(dailyTurf(launch).live,true);
  assert.equal(dailyTurf(launch+day).id,'brooklyn-front');
});
test('all 1,977 artwork numbers map to the verified twenty crew slots',()=>{
  assert.equal(CREWS.length,20);
  assert.equal(TURFS[0].id,'south-side-union');
  assert.equal(TURFS[1].id,'brooklyn-front');
  assert.equal(crewForArtwork(4).id,'northern-division');
  assert.equal(crewForArtwork(24).id,'northern-division');
  assert.equal(crewForArtwork(1977).id,'kobe-independents');
  assert.equal(crewForArtwork(1978),undefined);
  const counts = Array(20).fill(0);
  for(let i=1;i<=1977;i++)counts[crewForArtwork(i).crewIndex]++;
  assert.deepEqual(counts,[...Array(17).fill(99),98,98,98]);
});
test('all twenty real home turfs rotate on UTC midnight, and day 21 returns to South Side',()=>{
  assert.deepEqual(TURFS.map(t=>t.id),TURF_ORDER);
  assert.equal(new Set(TURF_ORDER).size,20);
  assert.equal(resolveTurf(start-1,null,'2026-12-20').id,'default');
  const dates=Array.from({length:21},(_,i)=>resolveTurf(start+i*day,null,'2026-12-20'));
  assert.equal(dates[0].id,'south-side-union');
  assert.equal(dates[1].id,'brooklyn-front');
  assert.equal(dates[20].id,'south-side-union');
  assert.deepEqual(dates.slice(0,20).map(t=>t.id),TURF_ORDER);
  for(const turf of dates.slice(0,20)){
    assert.equal(turf.live,true);
    assert.equal(turf.assetsReady,true);
    assert.ok(turf.voice.endsWith('/'+turf.id+'/welcome.mp3'));
  }
});
test('every local artwork and welcome recording referenced by the twenty turfs exists',()=>{
  for(const turf of TURFS){
    for(const key of ['background','left','right','voice']){
      const path=turf[key];
      assert.ok(path);
      if(path.startsWith('/')){
        const file=new URL('../public'+path,import.meta.url);
        assert.ok(existsSync(file),path);
        assert.ok(readFileSync(file).length>1000,path);
      }else assert.equal(turf.id,'east-end-union');
    }
  }
});
test('every one of 1,977 Teddys gets a bonus on exactly one of the twenty days',()=>{
  const base={aggression:50,loyalty:97,style:100,cuteness:40};
  const live=TURF_ORDER.map((_,i)=>resolveTurf(start+i*day,null,'2026-12-20'));
  for(let id=1;id<=1977;id++){
    const active=live.filter(t=>homeAdvantage(id,t));
    assert.equal(active.length,1);
    assert.equal(active[0].id,crewForArtwork(id).id);
    for(const t of live){
      const expected=t.id===active[0].id?{aggression:55,loyalty:100,style:100,cuteness:45}:base;
      assert.deepEqual(withHomeBonus(base,id,t),expected);
    }
  }
  assert.deepEqual(base,{aggression:50,loyalty:97,style:100,cuteness:40});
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

test('daily rotation remains active after Day 2, with full artwork and audio',()=>{
 const launch=Date.parse(ROTATION_START+'T00:00:00Z');
 assert.equal(dailyTurf(launch+2*day).live,true);
 assert.equal(dailyTurf(launch+2*day).id,'northern-division');
 const future=dailyTurf(launch,'northern-division');
 assert.equal(future.assetsReady,true);
 assert.ok(future.voice.endsWith('/northern-division/welcome.mp3'));
 assert.equal(dailyTurf(launch+20*day).id,'south-side-union');
});
