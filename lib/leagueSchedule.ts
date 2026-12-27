// Crew ranked competition: Monday 00:00 to Sunday 00:00 in Japan.
// Sunday is a full prize day; the finished week's rankings remain selected.
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const JST_OFFSET = 9 * HOUR;

export const LEAGUE_CLOSED = 'Prize day: ranked battles reopen Monday at 00:00 JST. The final leaderboard is available now.';
export const LEAGUE_EXPIRED = 'This battle belonged to a previous league week and has expired without a result. Choose a Teddy to start a new battle.';

export function leagueSchedule(now = Date.now()) {
  const jst = new Date(now + JST_OFFSET);
  const daysSinceMonday = (jst.getUTCDay() + 6) % 7;
  jst.setUTCHours(0, 0, 0, 0);
  const startsAt = jst.getTime() - JST_OFFSET - daysSinceMonday * DAY;
  const closesAt = startsAt + 6 * DAY;
  const nextStartsAt = startsAt + 7 * DAY;
  return { isOpen: now < closesAt, startsAt, closesAt, nextStartsAt };
}
export type LeagueSchedule = ReturnType<typeof leagueSchedule>;
