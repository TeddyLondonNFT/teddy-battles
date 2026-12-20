import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {injectedProviders,injectedWalletName,MOBILE_WALLET_LINKS} from '../lib/walletDiscovery.ts';

const metamask={request:async()=>{},isMetaMask:true};
const coinbase={request:async()=>{},isCoinbaseBrowser:true};
test('detects a wallet even when the injected providers list is empty',()=>{
  assert.deepEqual(injectedProviders({...metamask,providers:[]}).map(injectedWalletName),['MetaMask']);
  assert.deepEqual(injectedProviders(null),[]);
  assert.deepEqual(injectedProviders(undefined),[]);
});
test('separate providers are deduplicated and invalid entries safely ignored',()=>{
  const injected={request:async()=>{},providers:[null,{},metamask,coinbase,metamask]};
  assert.deepEqual(injectedProviders(injected),[metamask,coinbase]);
  assert.equal(injectedWalletName(coinbase),'Coinbase Wallet');
  assert.equal(injectedWalletName(metamask),'MetaMask');
  assert.equal(injectedProviders({request:async()=>{},providers:[null]}).length,1);
});
test('both wallet links point to the official game and cannot initiate a transaction',()=>{
  const cb=new URL(MOBILE_WALLET_LINKS.coinbase);
  assert.equal(cb.origin,'https://go.cb-w.com');
  assert.equal(cb.pathname,'/dapp');
  assert.equal(cb.searchParams.get('cb_url'),'https://play.teddylondon.xyz/');
  const mm=new URL(MOBILE_WALLET_LINKS.metamask);
  assert.equal(mm.origin,'https://link.metamask.io');
  assert.equal(mm.pathname,'/dapp/play.teddylondon.xyz');
  assert.equal(mm.search,'');
});
test('no-provider experience offers clickable wallet links; sign-in checks remain enforced',()=>{
  const s=readFileSync(new URL('../app/beta/sign-in/CrewSignIn.tsx',import.meta.url),'utf8');
  assert.ok(s.includes('ready&&official&&!selected?'));
  assert.ok(s.includes('href={MOBILE_WALLET_LINKS.coinbase}'));
  assert.ok(s.includes('href={MOBILE_WALLET_LINKS.metamask}'));
  assert.ok(s.includes("window.addEventListener('ethereum#initialized',discover)"));
  assert.ok(s.includes('window.setInterval(discover,500)'));
  assert.ok(s.includes('disabled={!ready||!official||!selected||busy}'));
  assert.ok(s.includes("if(args.method!=='personal_sign')throw Error('Unexpected wallet request blocked.')"));
  assert.ok(s.includes("wallet:checkedWallet(selected.provider)"));
  assert.ok(s.includes("ORIGIN+'/beta/sign-in'"));
  assert.ok(s.includes("location.assign('/play?mode=ranked')"));
});
