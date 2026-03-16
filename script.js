const LEAGUES = [
  'All',
  'Premier League',
  'UEFA Champions League',
  'La Liga',
  'Serie A',
  'Bundesliga',
  'International matches'
];

const API_CONFIG = {
  enabled: true,
  endpoint: 'https://api-football-v1.p.rapidapi.com/v3/fixtures?live=all',
  headers: {
    'X-RapidAPI-Key': '2102b0f1b8msh70a4df9c2a2811cp10ae17jsn0b69486213cb',
    'X-RapidAPI-Host': 'api-football-v1.p.rapidapi.com'
  }
};

let allMatches = [];
let filteredLeague = 'All';

const byKickoffDesc = (a, b) => new Date(b.kickoff) - new Date(a.kickoff);

function normalizeApiMatch(raw) {
  const leagueName = raw.league?.name || 'International matches';
  const homeName = raw.teams?.home?.name || 'Home';
  const awayName = raw.teams?.away?.name || 'Away';
  const homeScore = Number(raw.goals?.home ?? 0);
  const awayScore = Number(raw.goals?.away ?? 0);
  const kickoffDate = raw.fixture?.date || new Date().toISOString();
  const slug = `${leagueName}-${homeName}-${awayName}-${kickoffDate}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

  const leagueLabel = LEAGUES.includes(leagueName) ? leagueName : 'International matches';
  return {
    id: slug,
    league: leagueLabel,
    kickoff: kickoffDate,
    headline: `${homeName} ${homeScore}-${awayScore} ${awayName}: AI live match report`,
    homeTeam: homeName,
    awayTeam: awayName,
    homeScore,
    awayScore,
    homeLogo: raw.teams?.home?.logo || 'images/logo-arsenal.svg',
    awayLogo: raw.teams?.away?.logo || 'images/logo-man-city.svg',
    image: 'images/match-premier.svg',
    summary: `${homeName} and ${awayName} are facing off in ${leagueName}. GoalFlash AI breaks down the game and key phases.`,
    stats: {
      possession: '50% - 50%',
      shots: 'N/A',
      shotsOnTarget: 'N/A',
      xG: 'N/A'
    },
    youtube: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    trending: false
  };
}

function generateAiReport(match) {
  const result =
    match.homeScore === match.awayScore
      ? `A tightly-fought draw saw ${match.homeTeam} and ${match.awayTeam} trade momentum throughout the night.`
      : match.homeScore > match.awayScore
        ? `${match.homeTeam} controlled key moments to beat ${match.awayTeam} in an important ${match.league} result.`
        : `${match.awayTeam} executed a sharp game plan to earn a valuable away win over ${match.homeTeam}.`;

  return `${result} GoalFlash's AI engine identified game-defining patterns, including chance quality, pressing intensity, and late-match control. The final score of ${match.homeScore}-${match.awayScore} reflected both tactical discipline and moments of individual quality.`;
}

async function fetchApiMatches() {
  if (!API_CONFIG.enabled) {
    return [];
  }

  const response = await fetch(API_CONFIG.endpoint, {
    method: 'GET',
    headers: API_CONFIG.headers
  });
  if (!response.ok) {
    return [];
  }

  const payload = await response.json();
  return (payload.response || []).map((fixture) => normalizeApiMatch(fixture));
}

async function fetchLocalMatches() {
  const response = await fetch('data/matches.json');
  if (!response.ok) {
    throw new Error('Unable to load local matches.json');
  }
  return response.json();
}

function buildCard(match) {
  return `
    <article class="match-card" data-league="${match.league}">
      <img class="match-cover" src="${match.image}" alt="${match.homeTeam} vs ${match.awayTeam}" loading="lazy" />
      <div class="match-body">
        <small>${match.league}</small>
        <h3>${match.headline}</h3>
        <div class="score-row">
          <div class="team-wrap"><img src="${match.homeLogo}" alt="${match.homeTeam} logo" loading="lazy" /><span>${match.homeTeam}</span></div>
          <span class="score">${match.homeScore} - ${match.awayScore}</span>
          <div class="team-wrap"><img src="${match.awayLogo}" alt="${match.awayTeam} logo" loading="lazy" /><span>${match.awayTeam}</span></div>
        </div>
        <p class="summary">${match.summary}</p>
        <a class="read-more" href="article.html?id=${encodeURIComponent(match.id)}">Read More →</a>
      </div>
    </article>
  `;
}

function renderLeagueChips() {
  const container = document.getElementById('leagueChips');
  if (!container) return;

  container.innerHTML = LEAGUES.map(
    (league) => `<button class="chip ${league === filteredLeague ? 'active' : ''}" data-league="${league}">${league}</button>`
  ).join('');

  container.addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (!chip) return;
    filteredLeague = chip.dataset.league;
    renderLeagueChips();
    renderHomeSections();
  });
}

function getVisibleMatches() {
  let matches = [...allMatches];
  if (filteredLeague !== 'All') {
    matches = matches.filter((match) => match.league === filteredLeague);
  }

  const query = document.getElementById('searchInput')?.value.trim().toLowerCase();
  if (query) {
    matches = matches.filter((match) =>
      [match.homeTeam, match.awayTeam, match.headline, match.league]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }

  return matches.sort(byKickoffDesc);
}

function renderTicker(matches) {
  const ticker = document.getElementById('tickerTrack');
  if (!ticker) return;
  const text = matches
    .slice(0, 8)
    .map((m) => `${m.league}: ${m.homeTeam} ${m.homeScore}-${m.awayScore} ${m.awayTeam}`)
    .join(' • ');
  ticker.innerHTML = `<span class="ticker-item">${text}</span><span class="ticker-item">${text}</span>`;
}

function renderHomeSections() {
  const latestContainer = document.getElementById('latestMatches');
  const trendingContainer = document.getElementById('trendingMatches');
  const videoContainer = document.getElementById('highlightVideos');

  if (!latestContainer || !trendingContainer || !videoContainer) return;

  const visible = getVisibleMatches();
  latestContainer.innerHTML = visible.map(buildCard).join('') || '<p>No matches found.</p>';

  const trending = visible.filter((match) => match.trending).slice(0, 4);
  trendingContainer.innerHTML = trending.map(buildCard).join('') || '<p>No trending matches in this filter.</p>';

  videoContainer.innerHTML = visible
    .slice(0, 4)
    .map(
      (match) =>
        `<iframe loading="lazy" src="${match.youtube}" title="${match.homeTeam} vs ${match.awayTeam} highlights" allowfullscreen></iframe>`
    )
    .join('');

  renderTicker(visible);
}

function renderArticlePage() {
  const articleContent = document.getElementById('articleContent');
  if (!articleContent) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const match = allMatches.find((item) => item.id === id) || allMatches[0];
  if (!match) {
    articleContent.innerHTML = '<p>Match not found.</p>';
    return;
  }

  const aiReport = generateAiReport(match);
  document.title = `${match.homeTeam} ${match.homeScore}-${match.awayScore} ${match.awayTeam} | GoalFlash`;

  articleContent.innerHTML = `
    <p class="eyebrow">${match.league}</p>
    <h1>${match.headline}</h1>
    <p><strong>${match.homeTeam}</strong> ${match.homeScore} - ${match.awayScore} <strong>${match.awayTeam}</strong></p>
    <img class="article-featured" src="${match.image}" alt="${match.homeTeam} vs ${match.awayTeam}" />
    <h2>AI-generated match report</h2>
    <p>${aiReport}</p>
    <h2>Key statistics</h2>
    <div class="stat-grid">
      <div class="stat-item"><strong>Possession:</strong> ${match.stats.possession}</div>
      <div class="stat-item"><strong>Shots:</strong> ${match.stats.shots}</div>
      <div class="stat-item"><strong>Shots on target:</strong> ${match.stats.shotsOnTarget}</div>
      <div class="stat-item"><strong>xG:</strong> ${match.stats.xG}</div>
    </div>
    <h2>Highlights</h2>
    <iframe loading="lazy" width="100%" height="420" src="${match.youtube}" title="${match.homeTeam} vs ${match.awayTeam} highlights" allowfullscreen></iframe>
  `;

  const related = allMatches
    .filter((item) => item.id !== match.id && (item.league === match.league || item.trending))
    .slice(0, 4);
  const relatedContainer = document.getElementById('relatedMatches');
  if (relatedContainer) {
    relatedContainer.innerHTML = related
      .map(
        (item) =>
          `<p><a href="article.html?id=${encodeURIComponent(item.id)}">${item.homeTeam} ${item.homeScore}-${item.awayScore} ${item.awayTeam}</a></p>`
      )
      .join('');
  }
}

async function bootstrap() {
  const currentYear = document.getElementById('currentYear');
  if (currentYear) currentYear.textContent = new Date().getFullYear();

  const [apiMatches, localMatches] = await Promise.allSettled([fetchApiMatches(), fetchLocalMatches()]);

  const resolvedApi = apiMatches.status === 'fulfilled' ? apiMatches.value : [];
  const resolvedLocal = localMatches.status === 'fulfilled' ? localMatches.value : [];

  allMatches = [...resolvedApi, ...resolvedLocal].sort(byKickoffDesc);

  renderLeagueChips();
  renderHomeSections();
  renderArticlePage();

  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', renderHomeSections);
  }
}

bootstrap();
