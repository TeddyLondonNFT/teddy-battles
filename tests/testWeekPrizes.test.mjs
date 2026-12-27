import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TEST_WEEK_PRIZES,TEST_WEEK_PRIZE_TITLE,TEST_WEEK_BONUS_COPY} from '../lib/testWeekPrizes.ts';

test('this week shows the six approved prizes in 3/2/1 order',()=>{
  assert.equal(TEST_WEEK_PRIZE_TITLE,"THIS WEEK'S PRIZES");
  assert.deepEqual(TEST_WEEK_PRIZES.map(group=>[group.place,group.teddys.length]),[['1ST PLACE',3],['2ND PLACE',2],['3RD PLACE',1]]);
  assert.equal(TEST_WEEK_BONUS_COPY,'PLUS MYSTERY PRIZES FOR RANDOM PLAYERS');
  const teddys=TEST_WEEK_PRIZES.flatMap(group=>group.teddys);
  assert.equal(new Set(teddys.map(teddy=>teddy.src)).size,6);
  assert.deepEqual(teddys.map(teddy=>teddy.src),[
    '/prizes/2026-12-28/first-1.webp',
    '/prizes/2026-12-28/first-2.webp',
    '/prizes/2026-12-28/first-3.webp',
    '/prizes/2026-12-28/second-1.webp',
    '/prizes/2026-12-28/second-2.webp',
    '/prizes/2026-12-28/third-1.webp',
  ]);
  for(const teddy of teddys){
    assert.ok(teddy.alt);
    const bytes=readFileSync(new URL('../public'+teddy.src,import.meta.url));
    assert.equal(bytes.subarray(0,4).toString(),'RIFF');
    assert.equal(bytes.subarray(8,12).toString(),'WEBP');
  }
});
test('prizes are included on the shared wallet connect screen, with mobile wrapping',()=>{
  const signIn=readFileSync(new URL('../app/beta/sign-in/CrewSignIn.tsx',import.meta.url),'utf8');
  const panel=readFileSync(new URL('../app/beta/sign-in/TestWeekPrizes.tsx',import.meta.url),'utf8');
  assert.match(signIn,/<\/nav>\s*<TestWeekPrizes\/>/);
  assert.match(panel,/aria-labelledby="test-week-prize-title"/);
  assert.match(panel,/@media\(max-width:450px\)/);
});
