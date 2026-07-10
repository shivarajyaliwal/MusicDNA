// =============================================
// Demo Mode — Realistic mock personality data
// =============================================

export const DEMO_PERSONALITY = {
  profile: {
    display_name: 'Demo Listener',
    id: 'demo_user',
    images: [],
    followers: { total: 247 },
  },
  archetype: {
    id: 'genre_nomad',
    name: 'The Genre Nomad',
    emoji: '🗺️',
    gradient: 'linear-gradient(135deg, #11998e, #38ef7d)',
    glowColor: 'rgba(17, 153, 142, 0.4)',
    desc: 'Labels don\'t apply to you. Your library is a world atlas — one minute K-Pop, next jazz, then metal, then lo-fi. Musical borders are a myth you actively disprove.',
    traits: ['Eclectic Curator', 'Genre-Agnostic', 'Cultural Explorer', 'Anti-Algorithm'],
    alterEgo: {
      name: 'Atlas Nova',
      tagline: 'Every genre is just home you haven\'t visited yet',
      emoji: '🌍',
      bio: 'Atlas Nova doesn\'t have a favorite genre because choosing one would be like choosing a favorite country. Music is geography, and they\'ve got stamps in every passport.',
      traits: ['🗺️ Sonic Explorer', '🌐 Genre Diplomat', '🎭 Cultural Chameleon', '🔭 Taste Pioneer'],
    },
  },
  genreDNA: [
    { name: 'Hip-Hop', percentage: 31 },
    { name: 'Pop', percentage: 24 },
    { name: 'Electronic', percentage: 18 },
    { name: 'Rock', percentage: 12 },
    { name: 'Jazz & Soul', percentage: 9 },
    { name: 'Other', percentage: 6 },
  ],
  moodSpectrum: [
    { key: 'joy',       label: 'Joy Index',    emoji: '☀️', gradient: 'linear-gradient(90deg, #FFD200, #FF6B6B)', value: 0.72, percentage: 72 },
    { key: 'intensity', label: 'Intensity',    emoji: '⚡', gradient: 'linear-gradient(90deg, #FF2D78, #FF6B35)', value: 0.68, percentage: 68 },
    { key: 'creativity',label: 'Creativity',   emoji: '🎨', gradient: 'linear-gradient(90deg, #8B5CF6, #3DFFEC)', value: 0.81, percentage: 81 },
    { key: 'chill',     label: 'Chill Factor', emoji: '🧊', gradient: 'linear-gradient(90deg, #3DFFEC, #667eea)', value: 0.44, percentage: 44 },
    { key: 'crowd',     label: 'Crowd Energy', emoji: '🎉', gradient: 'linear-gradient(90deg, #F7971E, #FFD200)', value: 0.76, percentage: 76 },
  ],
  stats: {
    avgTempo: 118,
    topArtist: 'Kendrick Lamar',
    tracksAnalyzed: 50,
    peakTime: '🌙 Late Night',
  },
  topTracks: [
    { id: '1', name: 'Not Like Us',        artist: 'Kendrick Lamar', image: '', feature: '🔥 Trending' },
    { id: '2', name: 'Espresso',           artist: 'Sabrina Carpenter', image: '', feature: '☀️ Feel Good' },
    { id: '3', name: 'Birds of a Feather', artist: 'Billie Eilish', image: '', feature: '💎 Hidden Gem' },
    { id: '4', name: 'Lose Control',       artist: 'Teddy Swims', image: '', feature: '' },
    { id: '5', name: 'Blinding Lights',    artist: 'The Weeknd', image: '', feature: '👑 #1 Track' },
  ],
  topArtists: [
    { name: 'Kendrick Lamar' },
    { name: 'Billie Eilish' },
    { name: 'Tyler, the Creator' },
  ],
  features: {
    energy: 0.68, valence: 0.72, danceability: 0.76,
    acousticness: 0.44, instrumentalness: 0.15, tempo: 118,
  },
  isDemo: true,
};
