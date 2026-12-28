# Development seed data

These files contain fictional data for an isolated development database. Import
the files once, in this order, using MongoDB Compass's **Add Data > Import JSON**:

1. `seasons.json`
2. `teams.json`
3. `players.json`
4. `fixturesresults.json`
5. `standings.json`
6. `posts.json`
7. `videos.json`

Each file is a JSON array using MongoDB Extended JSON for ObjectIds and dates.
The IDs connect players, fixtures, standings, posts, teams, and the 2026/2027
season. Team names match the frontend's existing route labels (`Blue Jays`,
`Madiba`, `Cirok`, and `TSG Walkers`).

Import only into an empty development database. Re-importing causes duplicate
`_id` and unique-index errors. Do not import data into `users`,
`passwordrecovers`, or `useremailverifications`; those collections should be
populated only by the authentication flows.

The video IDs are intentionally non-playable placeholders. Replace them with
valid public YouTube IDs if you want embedded videos to play.
