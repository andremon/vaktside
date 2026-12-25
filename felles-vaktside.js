// Finner hvem som har vakt og bygger vaktsiden. Brukes både av serveren og i nettleseren,
// så siden fortsetter å vise riktig vakt selv om serveren blir borte mens den står åpen.
(function (rot, lag) { if (typeof module === 'object' && module.exports) module.exports = lag(); else rot.Vaktside = lag(); })(typeof self !== 'undefined' ? self : this, function () {
  const SLAG = { smadyr: ['Smådyr', 'Hund, katt og andre kjæledyr'], stordyr: ['Produksjonsdyr og hest', 'Storfe, småfe, gris og hest'] };
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const F = (o) => new Intl.DateTimeFormat('nb-NO', { timeZone: 'Europe/Oslo', ...o });
  const fDag = F({ weekday: 'long', day: 'numeric', month: 'long' }), fDato = F({ year: 'numeric', month: '2-digit', day: '2-digit' }), fKl = F({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function naar(t, naa) {
    const kl = 'kl. ' + fKl.format(t).replace(':', '.'), dag = fDato.format(t);
    if (dag === fDato.format(naa)) return 'i dag ' + kl;
    if (dag === fDato.format(naa + 86400000)) return 'i morgen ' + kl;
    return fDag.format(t) + ' ' + kl;
  }
  const tlf = (t) => (t.length === 8 ? t.replace(/(..)(?=.)/g, '$1 ') : t);
  const tlfLenke = (t, kl) => `<a class="${kl}" href="tel:${t.length === 8 ? '+47' : ''}${esc(t)}">${esc(tlf(t))}</a>`;

  // Vakten som gjelder nå. Overlapper to vakter, vises begge.
  function status(d, slag, naa) {
    const l = d.vakter.filter((v) => v.slag === slag);
    return { naa: l.filter((v) => v.start <= naa && v.slutt > naa), neste: l.find((v) => v.start > naa) || null };
  }
  function innhold(d, naa) {
    const kort = d.vaktslag.map((slag) => {
      const s = status(d, slag, naa);
      const neste = s.neste ? `<p class="neste">Neste vakt: <strong>${esc(s.neste.navn)}</strong> fra ${naar(s.neste.start, naa)}</p>` : '';
      const na = s.naa.map((v) => `<div class="har">
          <p class="hvem">${esc(v.navn)}</p>
          ${v.telefon ? tlfLenke(v.telefon, 'ring') : '<p class="mangler">Nummeret mangler. Kontakt din egen klinikk.</p>'}
          ${v.adresse ? `<p class="adresse"><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(v.adresse)}" target="_blank" rel="noopener">${esc(v.adresse)}</a></p>` : ''}
          ${v.pris || v.pris_url ? `<p class="pris">${esc(v.pris || '')}${v.pris_url ? ` <a href="${esc(v.pris_url)}" target="_blank" rel="noopener">Klinikkens priser</a>` : ''}</p>` : ''}
          <p class="til">Har vakt til ${naar(v.slutt, naa)}</p></div>`).join('')
        || `<div class="ingen"><p class="hvem">Ingen har vakt akkurat nå</p>${d.beskjed_uten_vakt ? `<p>${esc(d.beskjed_uten_vakt)}</p>` : ''}</div>`;
      return `<section class="vaktkort${s.naa.length ? '' : ' uten'}"><h2>${SLAG[slag][0]}</h2><p class="dyr">${SLAG[slag][1]}</p>${na}${neste}</section>`;
    }).join('');
    return `${kort}${d.beskjed ? `<p class="beskjed">${esc(d.beskjed)}</p>` : ''}`;
  }
  return { innhold, status, esc, naar, tlf };
});
