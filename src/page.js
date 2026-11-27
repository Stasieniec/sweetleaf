const WEEKDAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const ext = (url) => (/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '');

// Today's date in Poland as YYYY-MM-DD, so a concert stays listed until its day is over.
const todayInPoland = (now) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw' }).format(now);

function concertRows(concerts, now) {
  const today = todayInPoland(now);
  const upcoming = (concerts.list || [])
    .filter((c) => c.date && c.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!upcoming.length) return '<p class="gigs-empty">Brak zaplanowanych koncertów.</p>';
  return `<ul class="gigs">${upcoming
    .map((c) => {
      const [y, m, d] = c.date.split('-').map(Number);
      const day = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
      const action = c.tickets
        ? `<a class="btn btn-dark" href="${esc(c.tickets)}"${ext(c.tickets)}>bilety</a>`
        : c.free
          ? '<span class="pill">wstęp wolny</span>'
          : '';
      return `<li class="gig">
          <div class="gig-date"><time datetime="${esc(c.date)}">${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}</time><span>${day}</span></div>
          <div class="gig-place"><strong>${esc(c.city)}</strong><span>${esc(c.venue)}</span></div>
          ${action}
        </li>`;
    })
    .join('')}</ul>`;
}

const OG_ALT = 'sweetleaf: pięciu członków zespołu przy stole przed czerwoną ścianą, nad nimi logo zespołu';

// schema.org data for search engines: the site, the band, the album, and upcoming concerts
// (concerts only while the section is shown on the page).
function structuredData(c, { a, socials, showConcerts, now }) {
  const site = `${c.url}/`;
  const band = { '@id': `${site}#band` };
  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${site}#website`,
      url: site,
      name: 'sweetleaf',
      alternateName: 'Sweetleaf',
      inLanguage: 'pl-PL',
      publisher: band,
    },
    {
      '@type': 'MusicGroup',
      ...band,
      name: 'sweetleaf',
      alternateName: 'Sweetleaf',
      url: site,
      logo: `${c.url}${a('/icon-512.png')}`,
      image: `${c.url}${a('/og.jpg')}`,
      genre: c.genre,
      ...(c.email ? { email: `mailto:${c.email}` } : {}),
      sameAs: socials.map((s) => s.url),
      member: c.members.map((m) => ({
        '@type': 'OrganizationRole',
        roleName: m.role,
        member: { '@type': 'Person', name: m.name },
      })),
    },
  ];
  if (c.album.title) {
    graph.push({
      '@type': 'MusicAlbum',
      '@id': `${site}#album`,
      name: c.album.title,
      byArtist: band,
      image: `${c.url}${a('/img/cover.webp')}`,
      url: c.album.spotify,
    });
  }
  if (showConcerts) {
    const today = todayInPoland(now);
    for (const g of c.concerts.list || []) {
      if (!g.date || g.date < today) continue;
      graph.push({
        '@type': 'MusicEvent',
        name: `sweetleaf: ${g.city}${g.venue ? `, ${g.venue}` : ''}`,
        startDate: g.date,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: {
          '@type': 'Place',
          name: g.venue || g.city,
          address: { '@type': 'PostalAddress', addressLocality: g.city, addressCountry: 'PL' },
        },
        performer: band,
        organizer: band,
        image: `${c.url}${a('/og.jpg')}`,
        ...(g.tickets ? { offers: { '@type': 'Offer', url: g.tickets, availability: 'https://schema.org/InStock' } } : {}),
        ...(g.free ? { isAccessibleForFree: true } : {}),
      });
    }
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function render(content, { asset, now }) {
  const c = content;
  const a = (p) => asset(p);
  const socials = c.socials.filter((s) => s.url);
  const instagram = c.socials.find((s) => s.name === 'instagram' && s.url);
  const platforms = c.album.platforms.filter((p) => p.url);
  const showConcerts = Boolean(c.concerts.show);

  const jsonLd = structuredData(c, { a, socials, showConcerts, now });

  return `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.description)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${c.url}/">
<meta name="theme-color" content="#17121a">
<meta property="og:type" content="website">
<meta property="og:locale" content="pl_PL">
<meta property="og:site_name" content="sweetleaf">
<meta property="og:title" content="sweetleaf">
<meta property="og:description" content="${esc(c.description)}">
<meta property="og:url" content="${c.url}/">
<meta property="og:image" content="${c.url}${a('/og.jpg')}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(OG_ALT)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="sweetleaf">
<meta name="twitter:description" content="${esc(c.description)}">
<meta name="twitter:image" content="${c.url}${a('/og.jpg')}">
<meta name="twitter:image:alt" content="${esc(OG_ALT)}">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" type="image/png" sizes="48x48" href="${a('/favicon-48.png')}">
<link rel="icon" type="image/png" sizes="192x192" href="${a('/icon-192.png')}">
<link rel="apple-touch-icon" href="${a('/apple-touch-icon.png')}">
<link rel="manifest" href="${a('/site.webmanifest')}">
<link rel="preload" href="${a('/fonts/bricolage-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" as="image" href="${a('/img/hero.webp')}" imagesrcset="${a('/img/hero-800.webp')} 800w, ${a('/img/hero.webp')} 1333w" imagesizes="100vw" fetchpriority="high">
<link rel="stylesheet" href="${a('/styles.css')}">
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
</head>
<body>

<header class="top">
  <nav class="nav" aria-label="menu">
    <a href="#muzyka">muzyka</a>
    ${showConcerts ? '<a href="#koncerty">koncerty</a>' : ''}
    <a href="#zespol">zespół i kontakt</a>
  </nav>
  ${instagram ? `<a class="top-link" href="${esc(instagram.url)}"${ext(instagram.url)}>instagram ↗</a>` : ''}
</header>

<main>
  <section class="hero" id="start">
    <img class="hero-photo" src="${a('/img/hero.webp')}" srcset="${a('/img/hero-800.webp')} 800w, ${a('/img/hero.webp')} 1333w" sizes="100vw" width="1333" height="2000" alt="sweetleaf: pięciu członków zespołu przy stole, czerwona ściana i żarówki" fetchpriority="high">
    <h1 class="hero-logo"><img src="${a('/img/logo.webp')}" width="1000" height="514" alt="sweetleaf"></h1>
  </section>

  <section class="music" id="muzyka">
    <div class="record" aria-hidden="true">
      <span class="record-disc"></span>
      <span class="record-label"></span>
      <img class="record-cover" src="${a('/img/cover.webp')}" srcset="${a('/img/cover-600.webp')} 600w, ${a('/img/cover.webp')} 1200w" sizes="(max-width: 700px) 70vw, 450px" width="1200" height="1210" alt="" loading="lazy">
    </div>
    <div class="music-text">
      <p class="eyebrow">nowy album</p>
      ${c.album.title ? `<h2 class="album-title">${esc(c.album.title)}</h2>` : ''}
      ${c.album.released ? `<p class="album-date">${esc(c.album.released)}</p>` : ''}
      <a class="btn btn-amber" href="${esc(c.album.spotify)}"${ext(c.album.spotify)}>słuchaj na Spotify</a>
      ${platforms.length ? `<p class="platforms">${platforms.map((p) => `<a href="${esc(p.url)}"${ext(p.url)}>${esc(p.name)}</a>`).join('')}</p>` : ''}
    </div>
  </section>

  <img class="strip strip-studio" src="${a('/img/studio.webp')}" srcset="${a('/img/studio-800.webp')} 800w, ${a('/img/studio.webp')} 1500w" sizes="100vw" width="1500" height="2000" alt="sweetleaf w studiu" loading="lazy">

  ${
    showConcerts
      ? `<section class="concerts" id="koncerty">
    <div class="concerts-head">
      <h2 class="big">koncerty</h2>
      <img class="fish" src="${a('/img/ryby.webp')}" width="735" height="480" alt="" loading="lazy">
    </div>
    ${concertRows(c.concerts, now)}
    ${c.concerts.pastUrl ? `<a class="underline" href="${esc(c.concerts.pastUrl)}"${ext(c.concerts.pastUrl)}>wcześniejsze koncerty</a>` : ''}
  </section>

  <img class="strip strip-garaz" src="${a('/img/garaz.webp')}" srcset="${a('/img/garaz-1000.webp')} 1000w, ${a('/img/garaz.webp')} 2000w" sizes="100vw" width="2000" height="1333" alt="sweetleaf gra w klubie Garaż" loading="lazy">`
      : ''
  }

  <section class="band" id="zespol">
    <h2 class="big">zespół</h2>
    <img class="band-photo" src="${a('/img/ogrod.webp')}" srcset="${a('/img/ogrod-1000.webp')} 1000w, ${a('/img/ogrod.webp')} 2000w" sizes="92vw" width="2000" height="1500" alt="sweetleaf gra koncert w ogrodzie" loading="lazy">
    <div class="band-text">
      ${c.bio ? `<p class="bio">${esc(c.bio)}</p>` : ''}
      <ul class="members">
        ${c.members.map((m) => `<li><span>${esc(m.name)}</span><span class="role">${esc(m.role)}</span></li>`).join('')}
      </ul>
    </div>
  </section>

  <img class="strip strip-duo" src="${a('/img/garaz-duo.webp')}" srcset="${a('/img/garaz-duo-1000.webp')} 1000w, ${a('/img/garaz-duo.webp')} 2000w" sizes="100vw" width="2000" height="1333" alt="wokalista i gitarzysta sweetleaf na scenie" loading="lazy">

  <section class="contact" id="kontakt">
    <div>
      <h2 class="big big-small">kontakt</h2>
      ${c.email ? `<p class="muted">${esc(c.emailLabel)}</p><a class="email" href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}
    </div>
    ${socials.length ? `<p class="socials">${socials.map((s) => `<a class="pill pill-link" href="${esc(s.url)}"${ext(s.url)}>${esc(s.name)}</a>`).join('')}</p>` : ''}
  </section>
</main>

<footer class="foot">
  <img src="${a('/img/logo-white.webp')}" width="400" height="206" alt="" loading="lazy">
  <span>© ${now.getUTCFullYear()} sweetleaf</span>
</footer>

</body>
</html>`;
}
