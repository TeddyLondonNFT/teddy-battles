import { dailyTurf } from '../lib/dailyTurf';
import { leagueSchedule } from '../lib/leagueSchedule';
import CrewSignIn from './beta/sign-in/CrewSignIn';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Turf Wars 2.0 — Teddy London', description: 'Connect your wallet, choose your Teddy and battle for your turf.' };

export default function HomePage(){
  return <CrewSignIn initialTurf={dailyTurf()} initialLeague={leagueSchedule()}/>;
}

