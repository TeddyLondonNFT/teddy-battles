export type Turf = {
  id: string;
  crew: string;
  welcome: string;
  // Artwork numbers interleave the twenty crews; verified for every CSV row.
  crewIndex: number;
  // Set these only once the corresponding original artwork has been uploaded.
  background?: string;
  left?: string;
  right?: string;
  voice?: string;
};

const ASSETS = 'https://teddylondon.xyz/turf-wars-assets/assets/';
export const DEFAULT_TURF_ART = {
  background: ASSETS + 'turfwars_background.jpg',
  left: ASSETS + 'left-teddy.webp',
  right: ASSETS + 'right-teddy.webp',
};

// Authoritative crew spellings and indices from the 1,977-row collection metadata CSV.
export const CREWS: readonly Turf[] = [
  {id:'borough-front', crew:'The Borough Front', welcome:'Welcome to the Borough', crewIndex:0},
  {id:'south-coast-alliance', crew:'The South Coast Alliance', welcome:'Welcome to the South Coast', crewIndex:1},
  {id:'east-end-union', crew:'The East End Union', welcome:'Welcome to the East End', crewIndex:2},
  {id:'northern-division', crew:'The Northern Division', welcome:'Welcome to the North Side', crewIndex:3},
  {id:'midlands-collective', crew:'The Midlands Collective', welcome:'Welcome to the Midlands', crewIndex:4},
  {id:'clyde-casuals', crew:'The Clyde Casuals', welcome:'Welcome to the Clyde', crewIndex:5},
  {id:'mersey-independent', crew:'The Mersey Independent', welcome:'Welcome to the Mersey', crewIndex:6},
  {id:'brooklyn-front', crew:'The Brooklyn Front', welcome:'Welcome to Brooklyn', crewIndex:7},
  {id:'south-side-union', crew:'The South Side Union', welcome:'Welcome to the South Side', crewIndex:8},
  {id:'detroit-division', crew:'The Detroit Division', welcome:'Welcome to Detroit', crewIndex:9},
  {id:'oakland-independents', crew:'The Oakland Independents', welcome:'Welcome to Oakland', crewIndex:10},
  {id:'queens-alliance', crew:'The Queens Alliance', welcome:'Welcome to Queens', crewIndex:11},
  {id:'harbor-city-firm', crew:'The Harbor City Firm', welcome:'Welcome to Harbor City', crewIndex:12},
  {id:'osaka-front', crew:'The Osaka Front', welcome:'Welcome to Osaka', crewIndex:13},
  {id:'yokohama-union', crew:'The Yokohama Union', welcome:'Welcome to Yokohama', crewIndex:14},
  {id:'shinjuku-alliance', crew:'The Shinjuku Alliance', welcome:'Welcome to Shinjuku', crewIndex:15},
  {id:'kobe-independents', crew:'The Kobe Independents', welcome:'Welcome to Kobe', crewIndex:16},
  {id:'nagoya-division', crew:'The Nagoya Division', welcome:'Welcome to Nagoya', crewIndex:17},
  {id:'saitama-casuals', crew:'The Saitama Casuals', welcome:'Welcome to Saitama', crewIndex:18},
  {id:'east-tokyo-firm', crew:'The East Tokyo Firm', welcome:'Welcome to East Tokyo', crewIndex:19},
];
// Start the rotation with the North Side, then continue in collection order.
export const TURFS: readonly Turf[] = [...CREWS.slice(3), ...CREWS.slice(0,3)];
export const HOME_BONUS = 5;
export const HOME_TRAITS = ['aggression','loyalty','style','cuteness'] as const;

export function crewForArtwork(id: number): Turf | undefined {
  if (!Number.isInteger(id)||id<1||id>1977) return undefined;
  return CREWS[(id-1)%CREWS.length];
}

export function homeAdvantage(id: number, turf: Pick<DailyTurf,'id'|'live'|'preview'>, allowPreview=false): boolean {
  return (turf.live || (allowPreview && turf.preview)) && crewForArtwork(id)?.id===turf.id;
}

export function withHomeBonus<T extends Record<(typeof HOME_TRAITS)[number],number>>(stats: T, id: number, turf: Pick<DailyTurf,'id'|'live'|'preview'>, allowPreview=false): T {
  if(!homeAdvantage(id,turf,allowPreview))return {...stats};
  const result={...stats};
  for(const trait of HOME_TRAITS)Object.assign(result,{[trait]:Math.min(100,stats[trait]+HOME_BONUS)});
  return result;
}

// Intentionally unconfigured until all 20 turfs & the ranked server are ready.
// Set to the agreed launch date (YYYY-MM-DD, UTC) in the release change.
export const ROTATION_START: string | null = null;
const DAY = 86_400_000;

export function rotationIndex(now: number, start: number, count: number): number {
  if (!Number.isFinite(now) || !Number.isFinite(start) || !Number.isInteger(count) || count < 1) {
    throw new Error('Invalid turf rotation');
  }
  const elapsed = Math.floor(now / DAY) - Math.floor(start / DAY);
  return ((elapsed % count) + count) % count;
}

export function nextUtcMidnight(now: number): number {
  return (Math.floor(now / DAY) + 1) * DAY;
}

export function rotationReady(turfs: readonly Turf[], start: string | null): boolean {
  return !!start && /^\d{4}-\d{2}-\d{2}$/.test(start) &&
    Number.isFinite(Date.parse(start + 'T00:00:00Z')) &&
    turfs.length === 20 && new Set(turfs.map(t => t.id)).size === 20 &&
    new Set(turfs.map(t => t.crew)).size === 20 &&
    turfs.every(t => t.id && t.crew && t.welcome && t.background && t.left && t.right);
}

export function dailyTurf(now: number = Date.now(), previewId?: string | null) {
  const preview = TURFS.find(t => t.id === previewId);
  const start = ROTATION_START ? Date.parse(ROTATION_START + 'T00:00:00Z') : NaN;
  const live = rotationReady(TURFS, ROTATION_START) && now >= start;
  const turf = preview ?? (live ? TURFS[rotationIndex(now, start, TURFS.length)] : undefined);
  return {
    id: turf?.id ?? 'default',
    crew: turf?.crew ?? null,
    crewIndex: turf?.crewIndex ?? null,
    welcome: turf?.welcome ?? 'Welcome to Turf Wars',
    background: turf?.background ?? DEFAULT_TURF_ART.background,
    left: turf?.left ?? DEFAULT_TURF_ART.left,
    right: turf?.right ?? DEFAULT_TURF_ART.right,
    voice: turf?.voice ?? null,
    assetsReady: !!(turf?.background&&turf?.left&&turf?.right),
    nextChange: nextUtcMidnight(now),
    live: live && !preview,
    preview: !!preview,
  };
}
export type DailyTurf = ReturnType<typeof dailyTurf>;
