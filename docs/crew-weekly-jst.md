# Crew League weekly schedule — Japan time

- Opens Monday 00:00 JST (Sunday 15:00 UTC).
- Closes Sunday 00:00 JST, at the end of Saturday (Saturday 15:00 UTC).
- All of Sunday JST is prize day. Completed weekly scores remain visible, and ranked starts and turns are blocked.
- Monday begins a new weekly leaderboard automatically; the all-time leaderboard and completed battle history remain intact.
- Unfinished matches cannot carry over. On a new start, an old session for that wallet and NFT is retained with `state.leagueExpired=true`, its open slot is released, and no battle result is created.
- Daily battle allowances and daily turf rotation retain their existing UTC-midnight schedule. Practice and classic leagues are unaffected.

Production changes: Supabase migration `crew_weekly_jst_prize_day` (SQL in `crew-weekly-jst.sql`), and crew-ranked Edge Function v9 (`crew-weekly-jst-edge.patch`; copy `lib/leagueSchedule.ts` as `leagueSchedule.ts` beside the existing entrypoint). Maintain the existing service-role-only database function execution privileges and JWT verification. No private stats or keys are included in these documentation files.

The public root and legacy wallet sign-in use the server schedule, and reload its status with the daily turf request. Ranked play also checks the schedule in the API and database; the browser's local clock does not enforce the cutoff.

`node --test tests/leagueSchedule.test.mjs` verifies boundary times including New Year. The database was verified during Sunday JST: starts and turns were rejected, and both leaderboard hashes and the completed match count matched before and after the migration.
