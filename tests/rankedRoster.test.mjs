import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script, createContext } from 'node:vm';

const source = readFileSync(new URL('../app/beta/route.ts', import.meta.url), 'utf8');
const prefix = 'const GAME_HTML = ';
const start = source.indexOf(prefix) + prefix.length;
const html = JSON.parse(source.slice(start, source.indexOf(';\n', start)));
const script = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
const homeLogic = script.slice(script.indexOf('function homeFor('), script.indexOf('function updateTurf('));
const renderLogic = script.slice(script.indexOf('function renderRankedRoster('), script.indexOf('function slideCharacters('));
const base = { aggression: 75, loyalty: 58, style: 45, cuteness: 99 };
const makeTeddy = (id, i) => ({id,token:i+100,crew:'Crew',baseStats:base,stats:base});
const nonHome = Array.from({length:30}, (_,i) => i+1000).filter(n => (n-1)%20!==8);
function setup(ids, {failed=[], query='', page=0, live=true, crewIndex=8}={}) {
  const mapped = ids.map(makeTeddy);
  const elements = new Map();
  const app = {innerHTML:'',querySelectorAll:()=>[]};
  const context = createContext({
    app, rankedRoster:{mapped,failed,count:mapped.length+failed.length,address:'0x'+'0'.repeat(40),streetName:'Tester'},
    rankedUsage:{lineup:[],openTokenIds:[],teddysUsed:0,battlesStarted:0},
    rankedSearch:query, rankedPage:page, rankedMode:true, streetNameDismissed:true, streetNameMessage:'',
    turfInfo:{live,crewIndex}, traits:Object.keys(base).map(k=>[k,k]),
    turfBanner:()=>'', esc:String, art:id=>'/art/'+id,
    document:{querySelector(selector){if(!elements.has(selector))elements.set(selector,{addEventListener(){}});return elements.get(selector);}}
  });
  new Script(homeLogic+renderLogic+'\nrenderRankedRoster();').runInContext(context);
  return {app,context,mapped, rerender: ()=>new Script('renderRankedRoster();').runInContext(context)};
}
function cardIds(markup) {return [...markup.matchAll(/<strong class="roster-id">#(\d+)<\/strong>/g)].map(m=>Number(m[1]));}
function cards(markup) {return [...markup.matchAll(/<button class="([^"]*)" data-token="(\d+)"[\s\S]*?<\/button>/g)];}
test('eligible Teddys from later pages appear first; other Teddys retain order',()=>{
  const ids=[...nonHome,1109,1129];
  assert.equal(ids.length,30);
  const {app,context,rerender,mapped}=setup(ids);
  assert.deepEqual(cardIds(app.innerHTML),[1109,1129,...nonHome.slice(0,10)]);
  assert.match(app.innerHTML,/2 loaded Teddys with home advantage today/);
  const found=cards(app.innerHTML);
  assert.equal(found[0][1],'home-teddy');
  assert.equal(found[1][1],'home-teddy');
  assert.equal(found[2][1],'');
  assert.match(found[0][0],/HOME ADVANTAGE · \+5/);
  assert.match(found[0][0],/aggression<\/span><b>80<\/b>/);
  assert.match(found[0][0],/cuteness<\/span><b>100<\/b>/);
  assert.match(found[2][0],/aggression<\/span><b>75<\/b>/);
  assert.deepEqual(mapped.map(m=>m.id),ids);
  context.rankedPage=1;rerender();
  assert.deepEqual(cardIds(app.innerHTML),nonHome.slice(10,22));
  context.rankedPage=2;rerender();
  assert.deepEqual(cardIds(app.innerHTML),nonHome.slice(22));
});
test('search works and home count still covers the full loaded roster',()=>{
  const {app}=setup([...nonHome,1109,1129],{query:'1129'});
  assert.deepEqual(cardIds(app.innerHTML),[1129]);
  assert.match(app.innerHTML,/2 loaded Teddys with home advantage today/);
});
test('zero matches and pending artwork are clear without claiming all owned Teddys loaded',()=>{
  const {app}=setup(nonHome,{failed:[41,42]});
  assert.match(app.innerHTML,/28 of 30 owned Teddys ready · 2 artwork lookups need retry/);
  assert.match(app.innerHTML,/No home advantage Teddys among the 28 loaded/);
  assert.equal(cards(app.innerHTML).filter(m=>m[1]==='home-teddy').length,0);
});
test('a single eligible Teddy is described correctly; other turf selection is dynamic',()=>{
  const {app,context,rerender}=setup([1109,1010,1041]);
  assert.match(app.innerHTML,/1 loaded Teddy with home advantage today/);
  context.turfInfo.crewIndex=9;rerender();
  assert.deepEqual(cardIds(app.innerHTML),[1010,1109,1041]);
  context.turfInfo.live=false;rerender();
  assert.deepEqual(cardIds(app.innerHTML),[1109,1010,1041]);
  assert.doesNotMatch(app.innerHTML,/roster-home-count|HOME ADVANTAGE/);
});
