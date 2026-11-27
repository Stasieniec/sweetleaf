// Cała treść strony. Puste pole ('') = ten element się nie pokazuje.

const spotify = 'https://open.spotify.com/artist/7GVFIPYHtusA9YpnlPo2gP';

export default {
  url: 'https://sweetleaf.pl',
  title: 'sweetleaf · zespół rock / indie',
  description: 'Zespół rock / indie. Nowy album „Sweetleaf”. Koncerty, współpraca, media: sweetleaf.hq@gmail.com.',
  genre: ['rock', 'indie'],

  album: {
    title: 'Sweetleaf',
    released: '',   // np. '12.12.2026'
    spotify,        // link pod przyciskiem "słuchaj na Spotify"
    platforms: [
      { name: 'YouTube', url: '' },
      { name: 'Apple Music', url: '' },
      { name: 'Tidal', url: '' },
      { name: 'Bandcamp', url: '' },
    ],
  },

  // Sekcja koncertów jest ukryta, dopóki show nie jest true.
  // Daty w formacie RRRR-MM-DD. Koncerty z przeszłości znikają same.
  // tickets: link do biletów; free: true pokazuje "wstęp wolny".
  concerts: {
    show: false,
    pastUrl: '',
    list: [
      // { date: '2026-12-12', city: 'Warszawa', venue: 'Klub', tickets: 'https://...', free: false },
    ],
  },

  bio: '',

  members: [
    { name: 'Jan Tytus Aderek', role: 'wokal' },
    { name: 'Sebastian Byczek', role: 'gitara' },
    { name: 'Józek Chódoń', role: 'bas' },
    { name: 'Maksymilian Głogowski', role: 'perkusja' },
    { name: 'Wojciech Wasilewski', role: 'klawisze' },
  ],

  email: 'sweetleaf.hq@gmail.com',
  emailLabel: 'koncerty, współpraca, media',

  socials: [
    { name: 'instagram', url: '' },
    { name: 'tiktok', url: '' },
    { name: 'youtube', url: '' },
    { name: 'spotify', url: spotify },
  ],
};
