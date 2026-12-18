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
// Keep CREWS in metadata order; only the daily schedule is reordered.
// Day one Brooklyn, day two South Side, followed by a mixed regional circuit.
export const TURF_ORDER = [
  'brooklyn-front', 'south-side-union', 'northern-division', 'osaka-front',
  'detroit-division', 'midlands-collective', 'yokohama-union', 'oakland-independents',
  'mersey-independent', 'shinjuku-alliance', 'queens-alliance', 'clyde-casuals',
  'kobe-independents', 'harbor-city-firm', 'south-coast-alliance', 'nagoya-division',
  'borough-front', 'saitama-casuals', 'east-end-union', 'east-tokyo-firm',
] as const;

// All 19 new artwork sets use the exact assets in public/turfs.
// The East End is the original Turf Wars backdrop and original side Teddys.
export const TURFS: readonly Turf[] = TURF_ORDER.map(id => {
  const crew = CREWS.find(t => t.id === id);
  if (!crew) throw new Error('Unknown turf in daily rotation: ' + id);
  const folder = '/turfs/' + id + '/';
  const art = id === 'east-end-union' ? DEFAULT_TURF_ART : {
    background: folder + 'background.webp',
    left: folder + 'left.webp',
    right: folder + 'right.webp',
  };
  return {...crew, ...art, voice: folder + 'welcome.mp3'};
});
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

// Quiet Day 1 playtest, approved 18 December 2026. Midnight UTC is the daily boundary.
export const ROTATION_START: string | null = '2026-12-18';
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
    new Date(start + 'T00:00:00Z').toISOString().slice(0,10) === start &&
    turfs.length === 20 && new Set(turfs.map(t => t.id)).size === 20 &&
    new Set(turfs.map(t => t.crew)).size === 20 &&
    turfs.every(t => t.id && t.crew && t.welcome && t.background && t.left && t.right && t.voice);
}

// The caller chooses the configured start date, never a ranked request parameter.
// This pure resolver also lets tests exercise the full launch circuit in advance.
export function resolveTurf(now: number, previewId: string | null | undefined, rotationStart: string | null) {
  const preview = TURFS.find(t => t.id === previewId);
  const start = rotationStart ? Date.parse(rotationStart + 'T00:00:00Z') : NaN;
  const live = rotationReady(TURFS, rotationStart) && now >= start;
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
    assetsReady: !!(turf?.background&&turf?.left&&turf?.right&&turf?.voice),
    nextChange: nextUtcMidnight(now),
    live: live && !preview,
    preview: !!preview,
  };
}
// Safe initial playtest: Day 1 and 2 have verified uploads. Pause the new
// rotation after Day 2 if the remaining release is not deployed in time.
export const QUIET_PLAYTEST_DAYS = 2;
export function dailyTurf(now: number = Date.now(), previewId?: string | null) {
  const end = Date.parse(ROTATION_START + 'T00:00:00Z') + QUIET_PLAYTEST_DAYS * DAY;
  const ready = TURFS.slice(0, QUIET_PLAYTEST_DAYS);
  if (previewId && !ready.some(t => t.id === previewId)) {
    const p=resolveTurf(now, previewId, null);
    if(p.preview)return {...p,...DEFAULT_TURF_ART,voice:null,assetsReady:false};
  }
  return resolveTurf(now, previewId, now < end ? ROTATION_START : null);
}
export type DailyTurf = ReturnType<typeof dailyTurf>;
