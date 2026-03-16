# GoalFlash

GoalFlash is a static, AI-powered football news website that auto-publishes match reports using API + local JSON data. It is designed for GitHub Pages deployment.

## Features
- Homepage with hero section, latest matches, trending matches, league categories, and highlight videos
- Match article page with AI-generated report, statistics, and embedded YouTube highlights
- Search bar and league filters
- Latest results ticker
- Responsive dark sports UI with modern card-based design
- SEO-friendly metadata for social previews and discoverability

## Project Structure
```
goalflash/
  index.html
  article.html
  style.css
  script.js
  data/
    matches.json
  images/
```

## Football API Integration
`script.js` includes a RapidAPI API-Football integration layer.

- Live mode is enabled by default and calls: `https://api-football-v1.p.rapidapi.com/v3/fixtures?live=all`.
- The provided headers include `X-RapidAPI-Key` and `X-RapidAPI-Host` in `API_CONFIG.headers`.
- If the API is unavailable or rate-limited, the site still merges in local fallback data from `data/matches.json`.

## Local Development
Open `index.html` with a local static server:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Deploy to GitHub Pages
1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose:
   - **Source:** Deploy from a branch
   - **Branch:** `main` (or your default branch)
   - **Folder:** `/ (root)`
4. Save and wait for deployment.
5. Your site will be available at:
   - `https://<your-username>.github.io/<repository-name>/`

## Notes
- If the repository name is not `goalflash`, update canonical URLs in `index.html`.
- For production API usage, add a robust data ingestion workflow (e.g., scheduled GitHub Action writing fresh JSON to `data/matches.json`).
