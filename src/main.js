// =============================================
// MusicDNA — Main App Entry Point & Router
// =============================================

import './style.css';
import { initiateSpotifyLogin, handleCallback, getStoredToken, clearToken, fetchAllSpotifyData } from './spotify.js';
import { analyzePersonality } from './analyzer.js';
import { renderResults, initCharts, animateMoodBars } from './renderer.js';
import { downloadCard, shareCard, copyResultsLink } from './exporter.js';
import { DEMO_PERSONALITY } from './demo.js';

const app = document.getElementById('app');

// ---------- Router ----------

function getRoute() {
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);

  if (path === '/callback' || params.has('code')) {
    return { page: 'callback', code: params.get('code'), error: params.get('error') };
  }

  // Demo mode
  if (params.has('demo') || sessionStorage.getItem('demo_mode') === '1') {
    return { page: 'demo' };
  }

  const token = getStoredToken();
  if (token) return { page: 'results' };

  return { page: 'landing' };
}

async function navigate() {
  const route = getRoute();
  renderBackground();

  switch (route.page) {
    case 'landing':   renderLanding();                         break;
    case 'callback':  await renderCallback(route.code, route.error); break;
    case 'results':   await renderResultsPage();              break;
    case 'demo':      await renderDemoPage();                 break;
  }
}

// ---------- Background Particles ----------

function renderBackground() {
  if (document.querySelector('.bg-mesh')) return;
  const bg = document.createElement('div');
  bg.className = 'bg-mesh';
  document.body.insertBefore(bg, app);

  for (let i = 0; i < 12; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 2;
    const colors = ['#7C3AED', '#FF2D78', '#3DFFEC', '#1DB954', '#F7971E'];
    p.style.cssText = `
      width: ${size}px; height: ${size}px;
      left: ${Math.random() * 100}vw;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      opacity: ${Math.random() * 0.5 + 0.2};
      animation-duration: ${Math.random() * 15 + 10}s;
      animation-delay: -${Math.random() * 15}s;
    `;
    document.body.appendChild(p);
  }
}

// ---------- Landing Page ----------

function renderLanding() {
  app.innerHTML = `
    <div class="page landing-page">
      <div class="landing-logo">
        <div class="logo-icon">🎵</div>
        <div class="logo-text">MusicDNA</div>
      </div>

      <div class="landing-hero">
        <div class="landing-eyebrow">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>
          Powered by Spotify
        </div>
        <h1 class="landing-title">
          Discover Your<br>
          <span class="gradient-text">Music DNA</span>
        </h1>
        <p class="landing-subtitle">
          Connect your Spotify and get a deep personality analysis based on your listening habits.
          Find your archetype, mood spectrum, and secret music alter ego.
        </p>

        <div class="cta-buttons">
          <button class="btn-spotify" id="btn-connect" aria-label="Connect with Spotify">
            <svg class="spotify-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
            </svg>
            Connect with Spotify
          </button>
          <button class="btn-demo" id="btn-demo" aria-label="Try Demo">
            ✨ Try Demo
          </button>
        </div>

        <div class="feature-pills">
          <div class="pill"><span class="pill-dot" style="background:#8B5CF6;"></span>8 Listening Archetypes</div>
          <div class="pill"><span class="pill-dot" style="background:#FF2D78;"></span>Mood Spectrum</div>
          <div class="pill"><span class="pill-dot" style="background:#3DFFEC;"></span>Genre DNA Chart</div>
          <div class="pill"><span class="pill-dot" style="background:#1DB954;"></span>Music Alter Ego</div>
          <div class="pill"><span class="pill-dot" style="background:#F7971E;"></span>Shareable Card</div>
        </div>
      </div>

      <div class="preview-strip">
        <div class="preview-card-mini">
          <div class="mini-icon">🌈</div>
          <div class="mini-title">Your Archetype</div>
          <div class="mini-desc">8 unique listener personalities scored from your audio data</div>
        </div>
        <div class="preview-card-mini">
          <div class="mini-icon">🎭</div>
          <div class="mini-title">Alter Ego</div>
          <div class="mini-desc">Meet the music persona living inside your playlist</div>
        </div>
        <div class="preview-card-mini">
          <div class="mini-icon">🧬</div>
          <div class="mini-title">Genre DNA</div>
          <div class="mini-desc">Visual breakdown of your musical chromosome map</div>
        </div>
        <div class="preview-card-mini">
          <div class="mini-icon">📊</div>
          <div class="mini-title">Mood Spectrum</div>
          <div class="mini-desc">5-axis emotion profile from real audio feature analysis</div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-connect')?.addEventListener('click', () => initiateSpotifyLogin());
  document.getElementById('btn-demo')?.addEventListener('click', () => {
    sessionStorage.setItem('demo_mode', '1');
    renderDemoPage();
  });
}

// ---------- Demo Page ----------

async function renderDemoPage() {
  sessionStorage.setItem('demo_mode', '1');

  // Show a brief loading animation
  renderLoadingPage(0);
  const steps = [1, 2, 3, 4, 5];
  for (const s of steps) {
    await sleep(300);
    updateLoadingStep(s);
  }
  await sleep(400);

  await renderResultsPage(DEMO_PERSONALITY);
}

// ---------- Loading / Callback Page ----------

const LOADING_STEPS = [
  { icon: '🔐', text: 'Authenticating with Spotify' },
  { icon: '👤', text: 'Fetching your profile' },
  { icon: '🎵', text: 'Loading your top tracks' },
  { icon: '🎤', text: 'Analyzing top artists' },
  { icon: '🔬', text: 'Processing genre signals' },
  { icon: '🧬', text: 'Computing your music DNA' },
];

function renderLoadingPage(activeStep = 0) {
  app.innerHTML = `
    <div class="page loading-page">
      <div class="dna-spinner">
        <div class="dna-ring"></div>
        <div class="dna-ring"></div>
        <div class="dna-ring"></div>
        <div class="dna-ring">🧬</div>
      </div>
      <h1 class="loading-title">Decoding Your Music DNA</h1>
      <p class="loading-subtitle">Analyzing your Spotify listening habits...</p>
      <div class="loading-steps">
        ${LOADING_STEPS.map((step, i) => `
          <div class="loading-step ${i < activeStep ? 'done' : i === activeStep ? 'active' : ''}" id="step-${i}">
            <div class="step-icon">${step.icon}</div>
            <div class="step-text">${step.text}</div>
            <div class="step-check">✓</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function updateLoadingStep(stepIndex) {
  LOADING_STEPS.forEach((_, i) => {
    const el = document.getElementById(`step-${i}`);
    if (!el) return;
    el.className = 'loading-step';
    if (i < stepIndex) el.classList.add('done');
    else if (i === stepIndex) el.classList.add('active');
  });
}

async function renderCallback(code, error) {
  if (error) {
    renderError(`Spotify returned: ${error}`, 'Authorization Error');
    return;
  }
  if (!code) {
    renderError('No authorization code received from Spotify.', 'Auth Failed');
    return;
  }

  renderLoadingPage(0);

  try {
    updateLoadingStep(0);
    const { handleCallback } = await import('./spotify.js');
    const token = await handleCallback(code);
    window.history.replaceState({}, document.title, '/');

    let stepIndex = 1;
    const data = await fetchAllSpotifyData(token, () => {
      updateLoadingStep(Math.min(stepIndex++, LOADING_STEPS.length - 1));
    });

    updateLoadingStep(5);
    await sleep(500);

    const personality = analyzePersonality(data);
    sessionStorage.setItem('music_personality', JSON.stringify(personality));
    await renderResultsPage(personality);

  } catch (err) {
    console.error('Analysis error:', err);
    renderError(err.message || 'Something went wrong.', 'Analysis Failed');
  }
}

// ---------- Results Page ----------

async function renderResultsPage(personality = null) {
  if (!personality) {
    // Demo mode shortcut
    if (sessionStorage.getItem('demo_mode') === '1') {
      personality = DEMO_PERSONALITY;
    } else {
      const stored = sessionStorage.getItem('music_personality');
      if (stored) {
        try { personality = JSON.parse(stored); } catch { /* fallthrough */ }
      }
      if (!personality) {
        const token = getStoredToken();
        if (!token) { clearToken(); renderLanding(); return; }

        renderLoadingPage(1);
        try {
          let stepIndex = 1;
          const data = await fetchAllSpotifyData(token, () => {
            updateLoadingStep(Math.min(stepIndex++, LOADING_STEPS.length - 1));
          });
          updateLoadingStep(5);
          await sleep(500);
          personality = analyzePersonality(data);
          sessionStorage.setItem('music_personality', JSON.stringify(personality));
        } catch (err) {
          clearToken();
          renderError(err.message, 'Failed to load data');
          return;
        }
      }
    }
  }

  app.innerHTML = `<div class="page results-page" id="results-container">${renderResults(personality)}</div>`;

  requestAnimationFrame(() => {
    initCharts(personality.genreDNA);
    setTimeout(() => animateMoodBars(), 200);
  });

  document.getElementById('btn-reanalyze')?.addEventListener('click', () => {
    clearToken();
    sessionStorage.clear();
    renderLanding();
  });

  document.getElementById('btn-download')?.addEventListener('click', () => downloadCard());
  document.getElementById('btn-copy')?.addEventListener('click', () => copyResultsLink());
  document.getElementById('btn-native-share')?.addEventListener('click', () => shareCard());
}

// ---------- Error Page ----------

function renderError(message, title = 'Something went wrong') {
  app.innerHTML = `
    <div class="page error-page">
      <div class="error-icon">😵</div>
      <h1 class="error-title">${title}</h1>
      <p class="error-msg">${message}</p>
      <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;margin-top:1rem;">
        <button class="btn-spotify" id="btn-retry">↩ Try Again</button>
        <button class="btn-demo" id="btn-demo-fallback">✨ Try Demo Instead</button>
      </div>
    </div>
  `;

  document.getElementById('btn-retry')?.addEventListener('click', () => {
    clearToken();
    sessionStorage.clear();
    renderLanding();
  });

  document.getElementById('btn-demo-fallback')?.addEventListener('click', () => {
    clearToken();
    sessionStorage.clear();
    renderDemoPage();
  });
}

// ---------- Utils ----------

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ---------- Boot ----------
navigate();
