import { dailyTurf } from '../../../lib/dailyTurf';
import { leagueSchedule } from '../../../lib/leagueSchedule';
import CrewSignIn from './CrewSignIn';

// Resolve the active UTC turf on the server before sending the first HTML.
// The client refreshes at midnight but never starts on the original artwork.
export const dynamic = 'force-dynamic';
export default function Page(){
  return <CrewSignIn initialTurf={dailyTurf()} initialLeague={leagueSchedule()}/>;
}

