// =============================================
// Music Personality Analyzer
// (genre + metadata based — no audio features needed)
// =============================================

import {
  ARCHETYPES,
  ARCHETYPE_ORDER,
  GENRE_MACRO_MAP,
  NOSTALGIC_GENRES,
  MOOD_AXES,
  GENRE_MOOD_MAP,
} from './archetypes.js';

// ---------- Genre → Synthetic Feature Mapping ----------
// Since /audio-features is deprecated, we derive feature proxies from genres.

function deriveFeaturesFromGenres(topArtists, topTracks) {
  const allGenres = [];
  topArtists.forEach(a => (a.genres || []).forEach(g => allGenres.push(g.toLowerCase())));
  const genreStr = allGenres.join(' ');

  // Each value 0–1 derived from genre presence
  const features = {
    energy:           0.5,
    valence:          0.5,
    danceability:     0.5,
    acousticness:     0.5,
    instrumentalness: 0.1,
    speechiness:      0.15,
    tempo:            120,
  };

  // Energy signals
  if (/metal|hardcore|punk|drill|trap|edm|drum.and.bass|dnb|dubstep|rage/.test(genreStr)) features.energy = Math.min(features.energy + 0.35, 1);
  if (/rock|hip.hop|rap|house|techno|dance/.test(genreStr)) features.energy = Math.min(features.energy + 0.2, 1);
  if (/acoustic|folk|ambient|classical|sleep|piano|lo.fi|slow/.test(genreStr)) features.energy = Math.max(features.energy - 0.25, 0);
  if (/jazz|soul|blues|bossa/.test(genreStr)) features.energy = Math.max(features.energy - 0.1, 0);

  // Valence (happiness) signals
  if (/pop|dance|happy|feel.good|upbeat|summer|party/.test(genreStr)) features.valence = Math.min(features.valence + 0.25, 1);
  if (/k.pop|latin|reggaeton|afrobeats|funk/.test(genreStr)) features.valence = Math.min(features.valence + 0.2, 1);
  if (/sad|emo|doom|depressive|dark|goth|melanchol/.test(genreStr)) features.valence = Math.max(features.valence - 0.3, 0);
  if (/metal|post.punk|industrial|noise/.test(genreStr)) features.valence = Math.max(features.valence - 0.15, 0);

  // Danceability signals
  if (/dance|edm|house|techno|disco|funk|reggaeton|k.pop|club/.test(genreStr)) features.danceability = Math.min(features.danceability + 0.3, 1);
  if (/hip.hop|rap|trap|afrobeats|latin/.test(genreStr)) features.danceability = Math.min(features.danceability + 0.2, 1);
  if (/classical|ambient|post.rock|math.rock|jazz/.test(genreStr)) features.danceability = Math.max(features.danceability - 0.2, 0);

  // Acousticness signals
  if (/acoustic|folk|singer.songwriter|country|bluegrass|bossa|flamenco/.test(genreStr)) features.acousticness = Math.min(features.acousticness + 0.35, 1);
  if (/classical|piano|orchestral|chamber/.test(genreStr)) features.acousticness = Math.min(features.acousticness + 0.25, 1);
  if (/electronic|edm|synth|electro/.test(genreStr)) features.acousticness = Math.max(features.acousticness - 0.3, 0);

  // Instrumentalness
  if (/classical|jazz|ambient|instrumental|post.rock|math.rock|orchestral/.test(genreStr)) features.instrumentalness = Math.min(features.instrumentalness + 0.4, 1);
  if (/hip.hop|rap|pop|r.?n.?b/.test(genreStr)) features.instrumentalness = Math.max(features.instrumentalness - 0.05, 0);

  // Speechiness
  if (/hip.hop|rap|spoken|podcast|comedy/.test(genreStr)) features.speechiness = Math.min(features.speechiness + 0.3, 1);

  // Tempo proxy
  if (/metal|drum.and.bass|dnb|punk|fast|speed/.test(genreStr)) features.tempo = 160;
  else if (/dance|edm|house|techno/.test(genreStr)) features.tempo = 128;
  else if (/hip.hop|trap/.test(genreStr)) features.tempo = 90;
  else if (/ambient|lo.fi|slow|ballad/.test(genreStr)) features.tempo = 75;

  // Boost/dampen based on track popularity distribution
  const popularities = topTracks.map(t => t.popularity || 50);
  const avgPop = popularities.reduce((a, b) => a + b, 0) / (popularities.length || 1);
  // High popularity tracks skew pop/mainstream → more valence and danceability
  if (avgPop > 70) {
    features.valence = Math.min(features.valence + 0.08, 1);
    features.danceability = Math.min(features.danceability + 0.05, 1);
  }

  // Diversity bonus: many genres → reduce certainty (push toward 0.5)
  const uniqueGenres = new Set(allGenres).size;
  if (uniqueGenres > 15) {
    Object.keys(features).forEach(k => {
      if (k !== 'tempo') features[k] = features[k] * 0.85 + 0.5 * 0.15;
    });
  }

  return features;
}

// ---------- Genre DNA ----------

export function extractGenreDNA(topArtists) {
  const genreCount = {};

  topArtists.forEach((artist, idx) => {
    const weight = 1 + (topArtists.length - idx) / topArtists.length;
    (artist.genres || []).forEach(genre => {
      genreCount[genre] = (genreCount[genre] || 0) + weight;
    });
  });

  const macroCount = {};
  Object.entries(genreCount).forEach(([genre, count]) => {
    let mapped = 'Other';
    for (const [macro, subgenres] of Object.entries(GENRE_MACRO_MAP)) {
      if (subgenres.some(s => genre.includes(s) || s.includes(genre))) {
        mapped = macro;
        break;
      }
    }
    macroCount[mapped] = (macroCount[mapped] || 0) + count;
  });

  // If no genres found (new/private accounts), show a placeholder
  if (!Object.keys(macroCount).length) {
    return [{ name: 'Eclectic Mix', percentage: 100 }];
  }

  const total = Object.values(macroCount).reduce((a, b) => a + b, 0) || 1;
  const sorted = Object.entries(macroCount)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100),
    }));

  const top6 = sorted.slice(0, 6);
  const otherPct = sorted.slice(6).reduce((a, b) => a + b.percentage, 0);
  if (otherPct > 0) top6.push({ name: 'Other', count: 0, percentage: otherPct });

  const pctTotal = top6.reduce((a, b) => a + b.percentage, 0);
  if (pctTotal !== 100 && top6.length > 0) top6[0].percentage += 100 - pctTotal;

  return top6.filter(g => g.percentage > 0);
}

// ---------- Artist Popularity ----------

function avgArtistPopularity(topArtists) {
  const vals = topArtists.map(a => a.popularity).filter(Boolean);
  if (!vals.length) return 50;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

// ---------- Genre Diversity ----------

function getGenreDiversity(topArtists) {
  const all = new Set();
  topArtists.forEach(a => (a.genres || []).forEach(g => all.add(g)));
  return all.size;
}

// ---------- Nostalgic Detection ----------

function detectNostalgic(topArtists) {
  let score = 0;
  topArtists.forEach(a => {
    const genres = (a.genres || []).join(' ').toLowerCase();
    NOSTALGIC_GENRES.forEach(ng => { if (genres.includes(ng)) score++; });
  });

  // Also check: low avg follower ratio or old release dates on top tracks
  return score > topArtists.length * 0.25;
}

// ---------- Listening Time Patterns ----------

function analyzeListeningPatterns(recentlyPlayed) {
  if (!recentlyPlayed.length) return '🌙 Late Night';
  const hours = recentlyPlayed.map(item => new Date(item.played_at).getHours());
  const buckets = { morning: 0, afternoon: 0, evening: 0, latenight: 0 };
  hours.forEach(h => {
    if (h >= 5 && h < 12) buckets.morning++;
    else if (h >= 12 && h < 17) buckets.afternoon++;
    else if (h >= 17 && h < 22) buckets.evening++;
    else buckets.latenight++;
  });
  const peak = Object.entries(buckets).sort((a, b) => b[1] - a[1])[0][0];
  return { morning: '🌅 Morning', afternoon: '☀️ Afternoon', evening: '🌆 Evening', latenight: '🌙 Late Night' }[peak];
}

// ---------- Archetype Scoring ----------

function scoreArchetype(id, features, diversity, avgPop, isNostalgic) {
  const { energy, valence, danceability, acousticness, instrumentalness } = features;
  switch (id) {
    case 'sonic_hedonist':      return (danceability * 2.5) + (valence * 2.5);
    case 'hype_machine':        return (energy * 2.5) + (danceability * 2.5);
    case 'euphoric_escapist':   return (energy * 2.5) + (valence * 2.8);
    case 'brooding_poet':       return ((1 - valence) * 3) + (acousticness * 2);
    case 'introspective_drifter': return ((1 - energy) * 2.5) + (instrumentalness * 3);
    case 'genre_nomad':         return Math.min(diversity / 2.5, 4);
    case 'nostalgic_soul':      return isNostalgic ? 5 : 0;
    case 'underground_curator': return avgPop < 45 ? (45 - avgPop) / 9 : 0;
    default: return 0;
  }
}

// ---------- Mood Spectrum ----------

function computeMoodSpectrum(features) {
  return MOOD_AXES.map(axis => {
    let value = features[axis.feature] ?? 0.5;
    if (axis.transform) value = axis.transform(value);
    value = Math.min(Math.max(value, 0), 1);
    return { ...axis, value, percentage: Math.round(value * 100) };
  });
}

// ---------- Stats ----------

function computeStats(data, features) {
  return {
    avgTempo: Math.round(features.tempo),
    topArtist: data.topArtists[0]?.name || 'Unknown',
    tracksAnalyzed: data.topTracks.length,
    peakTime: analyzeListeningPatterns(data.recentlyPlayed),
  };
}

// ---------- Main ----------

export function analyzePersonality(data) {
  // Derive audio-feature proxies from genre + metadata
  const features = deriveFeaturesFromGenres(data.topArtists, data.topTracks);

  const genreDNA = extractGenreDNA(data.topArtists);
  const diversity = getGenreDiversity(data.topArtists);
  const avgPop = avgArtistPopularity(data.topArtists);
  const isNostalgic = detectNostalgic(data.topArtists);

  // Score all archetypes
  const scores = {};
  ARCHETYPE_ORDER.forEach(id => {
    scores[id] = scoreArchetype(id, features, diversity, avgPop, isNostalgic);
  });

  const topId = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] || 'sonic_hedonist';
  const archetype = ARCHETYPES[topId];

  const moodSpectrum = computeMoodSpectrum(features);
  const stats = computeStats(data, features);

  const topTracks = data.topTracks.slice(0, 5).map((track, i) => ({
    id: track.id,
    name: track.name,
    artist: track.artists?.[0]?.name || 'Unknown',
    album: track.album?.name || '',
    image: track.album?.images?.[1]?.url || track.album?.images?.[0]?.url || '',
    feature: getTrackHighlight(track, i),
  }));

  return {
    archetype,
    genreDNA,
    moodSpectrum,
    stats,
    topTracks,
    features,
    profile: data.profile,
    topArtists: data.topArtists.slice(0, 3),
  };
}

function getTrackHighlight(track, rank) {
  const pop = track.popularity || 0;
  const explicit = track.explicit;
  if (rank === 0) return '👑 #1 Track';
  if (pop > 85) return '🔥 Trending';
  if (pop < 30) return '💎 Hidden Gem';
  if (explicit) return '🎤 Raw Energy';
  return '';
}
