// Weekly Crew League prize artwork, in the approved 3 / 2 / 1 order (week beginning 2026-12-28 JST).
// Change this list for subsequent prize announcements; awarding is handled separately.
export const TEST_WEEK_PRIZES = [
  { place: '1ST PLACE', tone: 'gold', teddys: [
    { src: '/prizes/2026-12-28/first-1.webp', alt: 'Teddy with checked hat, pink bubblegum, gold-trimmed jacket and speakers' },
    { src: '/prizes/2026-12-28/first-2.webp', alt: 'Teddy with headphones, brown sunglasses and brown tracksuit top' },
    { src: '/prizes/2026-12-28/first-3.webp', alt: 'Teddy with samurai helmet, red mask and two dolls' },
  ] },
  { place: '2ND PLACE', tone: 'silver', teddys: [
    { src: '/prizes/2026-12-28/second-1.webp', alt: 'Teddy with spiky blond hair, red boot and broken bottle' },
    { src: '/prizes/2026-12-28/second-2.webp', alt: 'Teddy with red bow, white eye patch and dark patterned jacket' },
  ] },
  { place: '3RD PLACE', tone: 'bronze', teddys: [
    { src: '/prizes/2026-12-28/third-1.webp', alt: 'Teddy with green eyes, striped balaclava and tartan-lined coat' },
  ] },
] as const;

export const TEST_WEEK_PRIZE_TITLE = "THIS WEEK'S PRIZES";
export const TEST_WEEK_BONUS_COPY = 'PLUS MYSTERY PRIZES FOR RANDOM PLAYERS';
