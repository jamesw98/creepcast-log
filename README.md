# CreepCast Log

Log and rate CreepCast episodes. React + MUI, fully static; logs are kept in the browser's `localStorage`.

```sh
npm install
npm run dev       # http://localhost:5173
npm run build     # static output in dist/ (relative base, hash routing)
npm run scrape    # add new episodes to src/data/episodes.json (-- --full refreshes all of them)
```

Episodes come from the [CreepCast YouTube channel](https://www.youtube.com/@CreepPodcast), and logs are keyed by YouTube video id. All storage code is in `src/lib/logs.ts`.

## Deploying

Pushing to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`). The repo's Settings > Pages > Source must be set to "GitHub Actions".
