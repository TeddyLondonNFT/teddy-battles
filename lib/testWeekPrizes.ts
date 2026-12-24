// Test-week leaderboard prize artwork, in the approved 3 / 2 / 1 order.
// Change this list for subsequent prize announcements; awarding is handled separately.
export const TEST_WEEK_PRIZES = [
  { place: '1ST PLACE', tone: 'gold', teddys: [
    { src: '/prizes/test-week/first-1-flame.webp', alt: 'Teddy with flame helmet, blue coat and little angel' },
    { src: '/prizes/test-week/first-2.webp', alt: 'Teddy with green hood, 3D glasses and seagull' },
    { src: '/prizes/test-week/first-3.webp', alt: 'Teddy with peaked cap and blue trainer' },
  ] },
  { place: '2ND PLACE', tone: 'silver', teddys: [
    { src: '/prizes/test-week/second-1.webp', alt: 'Teddy with crown and red polo' },
    { src: '/prizes/test-week/second-2-astronaut.webp', alt: 'Astronaut Teddy with blue visor and Union Jack shirt' },
  ] },
  { place: '3RD PLACE', tone: 'bronze', teddys: [
    { src: '/prizes/test-week/third-1.webp', alt: 'Teddy with checked hat and cigar' },
  ] },
] as const;

export const TEST_WEEK_PRIZE_TITLE = 'TEST WEEK PRIZES';
export const TEST_WEEK_BONUS_COPY = 'PLUS MYSTERY PRIZES FOR RANDOM PLAYERS';
