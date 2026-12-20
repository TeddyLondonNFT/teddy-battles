// Use wallet-published app links to open the official game inside the
// wallet's browser. Nothing is signed or sent by opening these links.
export const MOBILE_WALLET_LINKS = {
  metamask: 'https://link.metamask.io/dapp/play.teddylondon.xyz',
  coinbase: 'https://go.cb-w.com/dapp?cb_url=https%3A%2F%2Fplay.teddylondon.xyz%2F',
} as const;

export type Provider = {
  request:(args:{method:string;params?:unknown[]})=>Promise<unknown>;
  isCoinbaseWallet?:boolean;
  isCoinbaseBrowser?:boolean;
  isMetaMask?:boolean;
  providers?:Provider[];
};

export function injectedProviders(ethereum:Provider|undefined|null):Provider[]{
  if(!ethereum)return [];
  // Some wallets expose an empty provider array until initialization.
  // Prefer individual providers when available, otherwise the injected object.
  const candidates=Array.isArray(ethereum.providers)&&ethereum.providers.length?ethereum.providers:[ethereum];
  const valid=[...new Set(candidates.filter(p=>typeof p?.request==='function'))];
  return valid.length?valid:typeof ethereum.request==='function'?[ethereum]:[];
}

export function injectedWalletName(provider:Provider):string{
  return provider.isCoinbaseWallet||provider.isCoinbaseBrowser?'Coinbase Wallet':provider.isMetaMask?'MetaMask':'Browser wallet';
}
