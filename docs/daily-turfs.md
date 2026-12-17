# Daily Turf — artwork and launch checklist

This is an isolated development feature; ranked production and the legacy leagues are unchanged. The rotation starts with the Northern Division, then continues in the collection metadata order. The start date remains unset until all art is available and the ranked function has been prepared.

## Artwork naming

Place each new turf's approved artwork under `public/turfs/<slug>/` using the following fixed filenames:

- `background.webp`
- `left.webp`
- `right.webp`
- `welcome.mp3` (optional)

Existing repository artwork references: background **2560 × 1933**, left Teddy **604 × 644 RGBA**, right Teddy **612 × 551 RGBA**. Match each respective existing cutout's positioning and transparency; confirm against the actually deployed WebP originals before final export. The existing defaults remain available until replacements are registered. The two sides are not identical pixel sizes.

| Order | Crew | Folder slug |
|---:|---|---|
| 1 | The Northern Division | `northern-division` |
| 2 | The Midlands Collective | `midlands-collective` |
| 3 | The Clyde Casuals | `clyde-casuals` |
| 4 | The Mersey Independent | `mersey-independent` |
| 5 | The Brooklyn Front | `brooklyn-front` |
| 6 | The South Side Union | `south-side-union` |
| 7 | The Detroit Division | `detroit-division` |
| 8 | The Oakland Independents | `oakland-independents` |
| 9 | The Queens Alliance | `queens-alliance` |
| 10 | The Harbor City Firm | `harbor-city-firm` |
| 11 | The Osaka Front | `osaka-front` |
| 12 | The Yokohama Union | `yokohama-union` |
| 13 | The Shinjuku Alliance | `shinjuku-alliance` |
| 14 | The Kobe Independents | `kobe-independents` |
| 15 | The Nagoya Division | `nagoya-division` |
| 16 | The Saitama Casuals | `saitama-casuals` |
| 17 | The East Tokyo Firm | `east-tokyo-firm` |
| 18 | The Borough Front | `borough-front` |
| 19 | The South Coast Alliance | `south-coast-alliance` |
| 20 | The East End Union | `east-end-union` |


## Code / verification
- `lib/dailyTurf.ts`: authoritative crew mapping from the collection CSV, rotation schedule, asset config and +5 capped home-bonus functionality.
- `/beta?preview=northern-division`: practice-only preview on a development deployment; any other confirmed slug also works. Preview query parameters cannot control ranked results or ranked turf.
- `/beta/sign-in?preview=northern-division`: welcome screen preview on a non-production deployment. Wallet sign-in remains restricted to the existing official origin.
- `node --test tests/dailyTurf.test.mjs`: pure code tests.
- Ranked integration: export the current private `crew-ranked` function into a private directory; execute `node scripts/prepare-ranked-turfs.mjs path/to/exported/function`. This prepares the Edge source, does not deploy it, and never includes private stats in the repository.
- On release, register real asset paths (absolute paths or HTTPS asset URLs, valid for the deployed frontend), set the agreed UTC start date, regenerate the ranked function from the same shared module, test in a safe environment and deploy only after review. The rotation and ranked boosts should go live together.
- A battle persists its starting turf in its saved state, so a battle resumed after midnight uses the old turf and bonuses. Both sides receive the +5 when eligible. No base NFT trait data is changed.
