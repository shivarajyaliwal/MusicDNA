# MusicDNA — Spotify Personality Analyzer 🎵

> A Spotify-Wrapped style music personality app that reveals your listening archetype, mood spectrum, genre DNA, and music alter ego.

![MusicDNA](https://img.shields.io/badge/Spotify-Powered-1DB954?style=for-the-badge&logo=spotify&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

## Features

- 🎭 **8 Listening Archetypes** — scored from real audio features (energy, valence, danceability, etc.)
- 🧬 **Genre DNA Chart** — interactive donut chart of your musical chromosome map
- 🌈 **Mood Spectrum** — 5-axis emotion profile (Joy, Intensity, Creativity, Chill, Crowd Energy)
- 🎭 **Music Alter Ego** — a unique persona card generated from your archetype
- 📊 **Top Tracks Display** — your most-played songs with audio feature highlights
- 📸 **One-Tap Share** — download as PNG or share natively

## Quick Start

### 1. Get a Spotify Client ID

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Add `http://localhost:5173/callback` as a **Redirect URI**
4. Copy your **Client ID**

### 2. Configure

```bash
# Copy the example env file
cp .env.example .env

# Edit .env and paste your Client ID:
VITE_SPOTIFY_CLIENT_ID=your_client_id_here
```

### 3. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and connect your Spotify!

## Tech Stack

- **Build**: Vite + Vanilla JS
- **Auth**: Spotify PKCE OAuth (no backend needed)
- **Charts**: Chart.js
- **Export**: html2canvas
- **Fonts**: Outfit + Space Grotesk (Google Fonts)

## Archetype Classification

The app classifies users into one of 8 archetypes based on Spotify audio features:

| Archetype | Key Signals |
|---|---|
| 🌈 The Euphoric Escapist | High energy + high valence |
| 🌑 The Brooding Poet | Low valence + high acousticness |
| ⚡ The Hype Machine | High danceability + high energy |
| 🌊 The Introspective Drifter | Low energy + high instrumentalness |
| 🗺️ The Genre Nomad | High genre diversity (8+ genres) |
| 🕰️ The Nostalgic Soul | Classic/retro genre presence |
| 🔭 The Underground Curator | Low artist popularity avg (<40) |
| 🎉 The Sonic Hedonist | Max danceability + max valence |

## Project Structure

```
src/
├── main.js       # App router + page rendering
├── spotify.js    # PKCE OAuth + API calls
├── analyzer.js   # Personality algorithm
├── archetypes.js # Archetype + alter ego definitions
├── renderer.js   # Card HTML + Chart.js
├── exporter.js   # html2canvas share/download
└── style.css     # Full design system
```

## AI Logs

AI conversation logs are in the `/ai-logs/` directory.

## License

MIT
