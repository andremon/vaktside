// Holder vaktsiden oppdatert: bytter vakt på klokkeslettet, og henter ny plan hvert minutt.
// Den statiske kopien (utenfor Railway) henter fra data-kilde, og viser sin egen plan når kilden er nede.
(function () {
  const el = document.getElementById('plan'), kilde = el.dataset.kilde || '';
  let data = JSON.parse(el.textContent);
  const mal = document.getElementById('innhold'), gammel = document.getElementById('gammel');
  let sist = '';
  const vis = () => { const h = Vaktside.innhold(data, Date.now()); if (h !== sist) { mal.innerHTML = h; sist = h; } };
  const naadd = (ja) => {
    gammel.hidden = ja;
    if (!ja) gammel.textContent = 'Får ikke kontakt med vaktplanen akkurat nå. Viser planen fra ' + Vaktside.naar(data.oppdatert, Date.now()) + '.';
  };
  const hent = () => fetch(kilde + '/' + data.slug + '.json', { cache: 'no-store', signal: AbortSignal.timeout(10000) })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => { data = j; naadd(true); }).catch(() => naadd(false)).then(vis);
  setInterval(hent, 60000);
  setInterval(vis, 10000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) hent(); });
  vis(); if (kilde) hent();
})();
