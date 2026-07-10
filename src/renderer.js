// =============================================
// Results Card Renderer
// =============================================

import Chart from 'chart.js/auto';

const CHART_COLORS = [
  '#8B5CF6', '#FF2D78', '#3DFFEC', '#F7971E',
  '#1DB954', '#FF6B6B', '#667eea', '#FFD200',
];

let genreChartInstance = null;

export function renderResults(personality) {
  const { archetype, genreDNA, moodSpectrum, stats, topTracks, profile, topArtists } = personality;

  return `
    <div class="results-header">
      <div class="results-logo">🎵 MusicDNA</div>
      <button class="btn-reanalyze" id="btn-reanalyze">↩ New Analysis</button>
    </div>

    <div id="dna-card">
      ${renderCardHeader(profile, stats)}
      <div class="card-body">
        ${renderArchetypeSection(archetype)}
        ${renderMoodSpectrum(moodSpectrum)}
        ${renderGenreDNA(genreDNA)}
        ${renderAlterEgo(archetype, topArtists)}
        ${renderTopTracks(topTracks)}
        ${renderStatsRow(stats)}
      </div>
      ${renderCardFooter()}
    </div>

    <div class="share-section">
      <button class="btn-share btn-download" id="btn-download">⬇️ Download Card</button>
      <button class="btn-share btn-copy" id="btn-copy">🔗 Copy Link</button>
      ${navigator.share ? `<button class="btn-share btn-native-share" id="btn-native-share">🚀 Share Card</button>` : ''}
    </div>
  `;
}

function renderCardHeader(profile, stats) {
  const avatarHTML = profile.images?.[0]?.url
    ? `<img src="${profile.images[0].url}" alt="${profile.display_name}" class="user-avatar" crossorigin="anonymous" />`
    : `<div class="user-avatar-placeholder">🎵</div>`;

  return `
    <div class="card-header-band">
      <div class="card-user-info">
        ${avatarHTML}
        <div class="user-details">
          <div class="user-name">${escapeHtml(profile.display_name || profile.id || 'Listener')}</div>
          <div class="user-label">Music Personality Profile</div>
        </div>
      </div>
      <div class="card-badge-row">
        <div class="spotify-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="#1DB954"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>
          Spotify Connected
        </div>
        <div class="tracks-badge">📊 ${stats.tracksAnalyzed} tracks analyzed</div>
      </div>
    </div>
  `;
}

function renderArchetypeSection(archetype) {
  return `
    <div class="card-section">
      <div class="section-label">Your Archetype</div>
      <div class="archetype-card" style="--archetype-gradient: ${archetype.gradient};">
        <div class="archetype-emoji-wrap" style="background: ${archetype.gradient}; box-shadow: 0 4px 30px ${archetype.glowColor};">
          ${archetype.emoji}
        </div>
        <div class="archetype-info">
          <div class="archetype-name">${archetype.name}</div>
          <div class="archetype-desc">${archetype.desc}</div>
          <div class="archetype-traits">
            ${archetype.traits.map(t => `<span class="trait-tag">${t}</span>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderMoodSpectrum(moodSpectrum) {
  return `
    <div class="card-section">
      <div class="section-label">Mood Spectrum</div>
      <div class="mood-bars">
        ${moodSpectrum.map(axis => `
          <div class="mood-bar-row">
            <div class="mood-bar-label">${axis.emoji} ${axis.label}</div>
            <div class="mood-bar-track">
              <div class="mood-bar-fill"
                style="background: ${axis.gradient};"
                data-target="${axis.percentage}"
                data-target-width="${axis.percentage}%">
              </div>
            </div>
            <div class="mood-bar-value">${axis.percentage}%</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderGenreDNA(genreDNA) {
  return `
    <div class="card-section">
      <div class="section-label">Genre DNA</div>
      <div class="genre-dna-grid">
        <div class="genre-chart-wrap">
          <canvas id="genre-chart"></canvas>
        </div>
        <div class="genre-list">
          ${genreDNA.map((g, i) => `
            <div class="genre-list-item">
              <div class="genre-dot" style="background: ${CHART_COLORS[i % CHART_COLORS.length]};"></div>
              <div class="genre-name">${g.name}</div>
              <div class="genre-pct">${g.percentage}%</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderAlterEgo(archetype, topArtists) {
  const ego = archetype.alterEgo;
  return `
    <div class="card-section">
      <div class="section-label">Music Alter Ego</div>
      <div class="alter-ego-card">
        <div class="alter-ego-header">
          <div class="alter-ego-avatar">${ego.emoji}</div>
          <div class="alter-ego-name-wrap">
            <div class="alter-ego-label">✦ Alter Ego Identity</div>
            <div class="alter-ego-name">${ego.name}</div>
            <div class="alter-ego-tagline">"${ego.tagline}"</div>
          </div>
        </div>
        <div class="alter-ego-bio">${ego.bio}</div>
        <div class="alter-ego-traits">
          ${ego.traits.map(t => `<span class="alter-ego-trait">${t}</span>`).join('')}
        </div>
        ${topArtists.length ? `
          <div class="section-label" style="margin-top: 0.5rem; margin-bottom: 0.6rem;">Signature Artists</div>
          <div class="alter-ego-artists">
            ${topArtists.map(a => `
              <div class="artist-chip">
                🎵 ${escapeHtml(a.name)}
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function renderTopTracks(topTracks) {
  if (!topTracks.length) return '';
  return `
    <div class="card-section">
      <div class="section-label">Top Tracks This Period</div>
      <div class="top-tracks-list">
        ${topTracks.map((track, i) => `
          <div class="track-item">
            <div class="track-rank">#${i + 1}</div>
            ${track.image
              ? `<img src="${track.image}" alt="${escapeHtml(track.name)}" class="track-img" crossorigin="anonymous" />`
              : `<div class="track-img" style="display:flex;align-items:center;justify-content:center;font-size:1.2rem;">🎵</div>`
            }
            <div class="track-info">
              <div class="track-name">${escapeHtml(track.name)}</div>
              <div class="track-artist">${escapeHtml(track.artist)}</div>
            </div>
            ${track.feature ? `<div class="track-feature">${track.feature}</div>` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderStatsRow(stats) {
  return `
    <div class="card-section">
      <div class="section-label">Your Stats</div>
      <div class="stats-row">
        <div class="stat-box">
          <div class="stat-value">${stats.tracksAnalyzed}</div>
          <div class="stat-label">Tracks Analyzed</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${stats.avgTempo}</div>
          <div class="stat-label">Avg BPM</div>
        </div>
        <div class="stat-box">
          <div class="stat-value" style="font-size: 0.9rem;">${escapeHtml(stats.topArtist)}</div>
          <div class="stat-label">Top Artist</div>
        </div>
        <div class="stat-box">
          <div class="stat-value" style="font-size: 0.85rem;">${stats.peakTime}</div>
          <div class="stat-label">Peak Listen Time</div>
        </div>
      </div>
    </div>
  `;
}

function renderCardFooter() {
  const year = new Date().getFullYear();
  return `
    <div class="card-footer">
      <div class="card-watermark">Made with <span>MusicDNA</span> · Powered by Spotify</div>
      <div class="card-year">${year}</div>
    </div>
  `;
}

// ---------- Post-render: Charts & Animations ----------

export function initCharts(genreDNA) {
  // Destroy previous chart instance
  if (genreChartInstance) {
    genreChartInstance.destroy();
    genreChartInstance = null;
  }

  const canvas = document.getElementById('genre-chart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  genreChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: genreDNA.map(g => g.name),
      datasets: [{
        data: genreDNA.map(g => g.percentage),
        backgroundColor: genreDNA.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]),
        borderColor: '#0d0d22',
        borderWidth: 3,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      cutout: '68%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.label}: ${ctx.parsed}%`,
          },
          backgroundColor: 'rgba(13, 13, 34, 0.9)',
          borderColor: 'rgba(255,255,255,0.1)',
          borderWidth: 1,
          titleColor: '#F0F0FF',
          bodyColor: 'rgba(240,240,255,0.7)',
          padding: 12,
        },
      },
      animation: {
        animateRotate: true,
        duration: 1200,
        easing: 'easeInOutQuart',
      },
    },
  });
}

export function animateMoodBars() {
  const bars = document.querySelectorAll('.mood-bar-fill');
  requestAnimationFrame(() => {
    bars.forEach(bar => {
      const target = bar.dataset.target || '0';
      bar.style.width = target + '%';
    });
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
