// =============================================
// Spotify OAuth PKCE + API Module
// =============================================

const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID || '';

// Redirect URI: explicit env var for production; hardcoded 127.0.0.1 for local dev.
// Spotify accepts http://127.0.0.1 (loopback) per RFC 8252 without the "not secure" warning.
const REDIRECT_URI = import.meta.env.VITE_REDIRECT_URI || 'http://127.0.0.1:5173/callback';

const SCOPES = [
  'user-top-read',
  'user-read-recently-played',
  'user-read-private',
  'user-read-email',
].join(' ');

// ---------- PKCE Helpers ----------

function generateRandomString(length) {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return values.reduce((acc, x) => acc + possible[x % possible.length], '');
}

async function generateCodeChallenge(codeVerifier) {
  const encoder = new TextEncoder();
  const data = encoder.encode(codeVerifier);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

// ---------- Auth Flow ----------

export async function initiateSpotifyLogin() {
  if (!CLIENT_ID) {
    alert('No Spotify Client ID found!\n\nCreate a .env file with:\nVITE_SPOTIFY_CLIENT_ID=your_client_id_here');
    return;
  }

  const codeVerifier = generateRandomString(64);
  const codeChallenge = await generateCodeChallenge(codeVerifier);

  sessionStorage.setItem('spotify_code_verifier', codeVerifier);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    scope: SCOPES,
    redirect_uri: REDIRECT_URI,
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
  });

  window.location.href = `https://accounts.spotify.com/authorize?${params}`;
}

export async function handleCallback(code) {
  const codeVerifier = sessionStorage.getItem('spotify_code_verifier');
  if (!codeVerifier) throw new Error('No code verifier found. Please try logging in again.');

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: codeVerifier,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error_description || 'Token exchange failed');
  }

  const data = await response.json();
  sessionStorage.setItem('spotify_access_token', data.access_token);
  sessionStorage.removeItem('spotify_code_verifier');
  return data.access_token;
}

export function getStoredToken() {
  return sessionStorage.getItem('spotify_access_token');
}

export function clearToken() {
  sessionStorage.removeItem('spotify_access_token');
}

// ---------- API Helpers ----------

async function spotifyFetch(endpoint, token) {
  const res = await fetch(`https://api.spotify.com/v1${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 401) {
    clearToken();
    throw new Error('Token expired. Please reconnect Spotify.');
  }

  if (res.status === 403) {
    console.error(`[MusicDNA] 403 on ${endpoint}`);
    throw new Error(
      `Access denied (403) on ${endpoint}.\n\n` +
      `This usually means:\n` +
      `1. Your Spotify account is not added as a test user — go to developer.spotify.com/dashboard → your app → Settings → User Management → add your email.\n` +
      `2. Check your email for a Spotify invite and accept it.\n` +
      `3. Try disconnecting and reconnecting Spotify.`
    );
  }

  if (!res.ok) throw new Error(`Spotify API error: ${res.status} on ${endpoint}`);
  return res.json();
}


// ---------- Data Fetching ----------
// NOTE: /audio-features is deprecated for new Spotify apps (returns 403).
// All personality scoring is derived from genres, popularity, release dates,
// and track metadata — fully available to all apps.

export async function fetchAllSpotifyData(token, onProgress) {
  onProgress('Fetching your profile...', 0);
  const profile = await spotifyFetch('/me', token);

  onProgress('Loading your top tracks...', 20);
  const [topTracksMedium, topTracksShort] = await Promise.all([
    spotifyFetch('/me/top/tracks?time_range=medium_term&limit=50', token),
    spotifyFetch('/me/top/tracks?time_range=short_term&limit=20', token),
  ]);

  onProgress('Loading your top artists...', 45);
  const [topArtistsMedium, topArtistsShort] = await Promise.all([
    spotifyFetch('/me/top/artists?time_range=medium_term&limit=50', token),
    spotifyFetch('/me/top/artists?time_range=short_term&limit=20', token),
  ]);

  onProgress('Reviewing recent listening...', 70);
  let recentlyPlayed = { items: [] };
  try {
    recentlyPlayed = await spotifyFetch('/me/player/recently-played?limit=50', token);
  } catch (e) {
    console.warn('Recently played unavailable', e);
  }

  onProgress('Computing your music DNA...', 88);

  return {
    profile,
    topTracks: topTracksMedium.items,
    topTracksShort: topTracksShort.items,
    topArtists: topArtistsMedium.items,
    topArtistsShort: topArtistsShort.items,
    audioFeatures: [], // deprecated endpoint — using genre/metadata scoring instead
    recentlyPlayed: recentlyPlayed.items || [],
  };
}
