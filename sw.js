/* Keeps the whole game on the device, so that it opens in airplane mode. A version is always kept complete:
   never half of one and half of another. tools/build.mjs fills in the version and the list. */
const NAME = 'hindsight-ea07a7fe17',
  HOME = new URL('./', self.location).href,
  FILES = [
    'css/style.css',
    'data/locked.bin',
    'font/archivo-ext.woff2',
    'font/archivo.woff2',
    'font/hand.woff2',
    'font/news.woff2',
    'font/shirt.woff2',
    'icon-180.png',
    'icon-192.png',
    'icon-512.png',
    'img/bay.webp',
    'img/bay0.webp',
    'img/blow.webp',
    'img/board.webp',
    'img/crowd.webp',
    'img/cup_cup.webp',
    'img/cup_europe.webp',
    'img/cup_league.webp',
    'img/cup_shield.webp',
    'img/cup_star.webp',
    'img/desk_formica.webp',
    'img/desk_formica_w.webp',
    'img/desk_oak.webp',
    'img/desk_oak_w.webp',
    'img/desk_walnut.webp',
    'img/desk_walnut_w.webp',
    'img/hero.webp',
    'img/hero_w.webp',
    'img/keys.webp',
    'img/mini.json',
    'img/mug.webp',
    'img/pen.webp',
    'img/player.json',
    'img/shelf.webp',
    'img/shirt1.webp',
    'img/shirt2.webp',
    'img/shirt3.webp',
    'img/shirts.json',
    'img/tunnel.webp',
    'img/tunnel_m.webp',
    'img/tunnel_w.webp',
    'img/tunnel_wm.webp',
    'img/whistle.webp',
    'js/audience.js',
    'js/board.js',
    'js/brief.js',
    'js/career.js',
    'js/chalk.js',
    'js/core.js',
    'js/crests.bin',
    'js/deal.js',
    'js/diary.js',
    'js/drama.js',
    'js/drill.js',
    'js/eye.js',
    'js/fit.js',
    'js/flat.js',
    'js/foe.js',
    'js/game.js',
    'js/gl.js',
    'js/grass.js',
    'js/ground.js',
    'js/guide.js',
    'js/hind.js',
    'js/home.js',
    'js/hook.js',
    'js/hub.js',
    'js/kids.js',
    'js/ledger.js',
    'js/life.js',
    'js/live.js',
    'js/look.js',
    'js/main.js',
    'js/match.js',
    'js/matchday.js',
    'js/meet.js',
    'js/mind.js',
    'js/needs.js',
    'js/office.js',
    'js/owners.js',
    'js/paper.js',
    'js/past.js',
    'js/pat.js',
    'js/records.js',
    'js/rivals.js',
    'js/roles.js',
    'js/room.js',
    'js/save.js',
    'js/scout.js',
    'js/screens.js',
    'js/season.js',
    'js/shirt.js',
    'js/shop.js',
    'js/side.js',
    'js/sim.worker.js',
    'js/sound.js',
    'js/squad.js',
    'js/stale.js',
    'js/stories.js',
    'js/summer.js',
    'js/tales.js',
    'js/talks.js',
    'js/threads.js',
    'js/trays.js',
    'js/ui.js',
    'js/verdict.js',
    'js/view.js',
    'js/vows.js',
    'js/wire.js',
    'js/year.js',
    'manifest.webmanifest'
  ].map(f => HOME + f);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME).then(c => c.addAll([HOME, ...FILES].map(f => new Request(f, { cache: 'reload' })))));
  if (!self.registration.active) self.skipWaiting();
});
self.addEventListener('message', e => {
  if (e.data === 'go') self.skipWaiting();
});
/* other pages share this web address, so only ever clear out this game's old copies */
self.addEventListener('activate', e =>
  e.waitUntil(
    caches
      .keys()
      .then(l => Promise.all(l.filter(n => n.startsWith('hindsight-') && n !== NAME).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  )
);
self.addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0].replace(/index\.html$/, '');
  if (e.request.method !== 'GET' || (u !== HOME && !FILES.includes(u))) return;
  e.respondWith(
    caches
      .open(NAME)
      .then(c => c.match(u))
      .then(r => r || fetch(e.request))
  );
});
