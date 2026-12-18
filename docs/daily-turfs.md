# Daily Turf — artwork and launch checklist

This is an isolated development feature; ranked production and the legacy leagues are unchanged. The rotation starts with Brooklyn on day 1 and South Side on day 2, then alternates through the remaining crews. All 20 welcome recordings and 19 new artwork sets are prepared. East End uses the existing original game scene. Quiet playtest start: 18 December 2026 (UTC); the daily turf resets at 00:00 UTC (09:00 Japan time).

## Artwork naming

The prepared files are under `public/turfs/<slug>/` using the following fixed filenames:

- `background.webp`
- `left.webp`
- `right.webp`
- `welcome.mp3` (required for the launch)

Background: **2560 × 1933**. New slide-in standard (both sides): **725 × 850 RGBA**, bottom aligned on a transparent canvas, with an approximately **470 px natural ear-to-ear span**. Preserve each source's head proportions, hats and accessories; do not stretch or redraw. The original defaults (604 × 644 left; 612 × 551 right) remain available until replacements are registered. Check the new artwork in the responsive game UI before launch.

The final user-supplied South Side Union left and Midlands Collective right character files are **870 × 850 RGBA** exceptions to the standard 725 × 850 canvas. Preserve their exact WebP bytes and allow 1.2× normal width when visual space permits; verify mobile fit. The originals remain archived.

| Day | Crew | Folder slug |
|---:|---|---|
| 1 | The Brooklyn Front | `brooklyn-front` |
| 2 | The South Side Union | `south-side-union` |
| 3 | The Northern Division | `northern-division` |
| 4 | The Osaka Front | `osaka-front` |
| 5 | The Detroit Division | `detroit-division` |
| 6 | The Midlands Collective | `midlands-collective` |
| 7 | The Yokohama Union | `yokohama-union` |
| 8 | The Oakland Independents | `oakland-independents` |
| 9 | The Mersey Independent | `mersey-independent` |
| 10 | The Shinjuku Alliance | `shinjuku-alliance` |
| 11 | The Queens Alliance | `queens-alliance` |
| 12 | The Clyde Casuals | `clyde-casuals` |
| 13 | The Kobe Independents | `kobe-independents` |
| 14 | The Harbor City Firm | `harbor-city-firm` |
| 15 | The South Coast Alliance | `south-coast-alliance` |
| 16 | The Nagoya Division | `nagoya-division` |
| 17 | The Borough Front | `borough-front` |
| 18 | The Saitama Casuals | `saitama-casuals` |
| 19 | The East End Union | `east-end-union` |
| 20 | The East Tokyo Firm | `east-tokyo-firm` |


## Code / verification
- `lib/dailyTurf.ts`: authoritative crew mapping from the collection CSV, rotation schedule, asset config and +5 capped home-bonus functionality.
- `/beta?preview=brooklyn-front`: practice-only preview on a development deployment; any other confirmed slug also works. Preview query parameters cannot control ranked results or ranked turf.
- `/beta/sign-in?preview=brooklyn-front`: welcome screen preview on a non-production deployment. Wallet sign-in remains restricted to the existing official origin.
- `node --test tests/dailyTurf.test.mjs`: pure code tests.
- Ranked integration: export the current private `crew-ranked` function into a private directory; execute `node scripts/prepare-ranked-turfs.mjs path/to/exported/function`. This prepares the Edge source, does not deploy it, and never includes private stats in the repository.
- On release, verify the assets on the frontend deployment, set the agreed UTC start date, regenerate the ranked function from the same shared module, test in a safe environment and deploy only after review. The rotation and ranked boosts should go live together.
- A battle persists its starting turf in its saved state, so a battle resumed after midnight uses the old turf and bonuses. Both sides receive the +5 when eligible. No base NFT trait data is changed.

## Welcome audio
All 20 original MP3s were validated and copied unchanged to their turf folder as `welcome.mp3`. `Tokyo.mp3` is mapped to East Tokyo; `harbourbay.mp3` is mapped to Harbor City. The welcome page tries playback automatically, with a replay button and wallet click fallback for browsers that block autoplay. The original ZIP is retained.

## Quiet Day 1 playtest deployment
Brooklyn and South Side art/audio are verified in this initial production release. The daily feature pauses safely after Day 2 if the full 20-turf deployment has not superseded it. The remaining full-quality assets are prepared locally and are being transferred. Existing ranked battles retain their original saved state.
