import './style.css';

const root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ───── Langue : français par défaut, anglais si le navigateur n'est pas en français ───── */
const titres = {
  fr: document.title,
  en: 'IBD Companion — Crohn’s & UC tracker, your data on your phone',
};
let lang = 'fr';
try {
  const saved = localStorage.getItem('mici-site-lang');
  if (saved === 'en' || saved === 'fr') lang = saved;
  else if (!/^fr/i.test(navigator.language || 'fr')) lang = 'en';
} catch (e) { /* stockage indisponible : on garde le français */ }

const textes = $$('[data-en]');
textes.forEach((el) => { el.dataset.fr = el.innerHTML; });
const alts = $$('[data-en-alt]');
alts.forEach((el) => { el.dataset.frAlt = el.alt; });
const liens = $$('[data-en-href]');
liens.forEach((el) => { el.dataset.frHref = el.getAttribute('href'); });

function appliquer(next) {
  lang = next;
  root.lang = next;
  document.dispatchEvent(new CustomEvent('langue-avant'));
  textes.forEach((el) => { el.innerHTML = next === 'en' ? el.dataset.en : el.dataset.fr; });
  alts.forEach((el) => { el.alt = next === 'en' ? el.dataset.enAlt : el.dataset.frAlt; });
  liens.forEach((el) => { el.setAttribute('href', next === 'en' ? el.dataset.enHref : el.dataset.frHref); });
  document.title = titres[next];
  document.dispatchEvent(new CustomEvent('langue-apres'));
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === next)));
  try { localStorage.setItem('mici-site-lang', next); } catch (e) { /* rien */ }
}
$$('[data-lang]').forEach((b) => b.addEventListener('click', () => appliquer(b.dataset.lang)));
if (lang === 'en') appliquer('en');

/* ───── Menu téléphone ───── */
const bar = $('#top-bar'), menu = $('#menu-btn');
const fermer = () => { bar.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
menu.addEventListener('click', () => { const o = bar.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); });
$$('#sheet a').forEach((a) => a.addEventListener('click', fermer));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
document.addEventListener('click', (e) => { if (!bar.contains(e.target)) fermer(); });

/* ───── En-tête : se cache en descendant, revient en remontant ───── */
let dernierY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  if (!bar.classList.contains('open')) bar.classList.toggle('cache', y > 500 && y > dernierY + 4);
  if (y < dernierY - 4) bar.classList.remove('cache');
  dernierY = y;
}, { passive: true });

/* ───── Formulaire de contact : même circuit que mrdigitalsolutions.fr (serveur Cloudflare → e-mail) ───── */
(() => {
  const f = $('#formContact');
  if (!f) return;
  const etat = $('#formEtat');
  const succes = $('.form-succes');
  const debut = Date.now();
  const T = {
    fr: { nom: 'Indiquez votre nom.', email: 'Vérifiez votre adresse e-mail.', message: 'Votre message est un peu court.', envoi: 'Envoi en cours…', limite: 'Trop de messages envoyés pour le moment. Réessayez plus tard ou écrivez-nous par e-mail.', echec: "Le message n'a pas pu partir. Réessayez, ou écrivez-nous par e-mail.", reseau: 'Pas de connexion. Réessayez, ou écrivez-nous par e-mail.' },
    en: { nom: 'Enter your name.', email: 'Check your email address.', message: 'Your message is a bit short.', envoi: 'Sending…', limite: 'Too many messages for now. Try again later or email us.', echec: 'The message could not be sent. Try again, or email us.', reseau: 'No connection. Try again, or email us.' },
  };
  const t = (k) => T[root.lang === 'en' ? 'en' : 'fr'][k];
  const msg = (x, c) => { etat.textContent = x; etat.className = 'form-etat ' + (c || ''); };
  const regles = {
    nom: (v) => v.trim().length >= 2,
    email: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()),
    message: (v) => v.trim().length >= 10,
  };
  const verifier = (nom, montrer) => {
    const el = f.elements[nom];
    const champ = el.closest('.champ');
    const ok = regles[nom](el.value);
    champ.classList.toggle('valide', ok);
    if (montrer || champ.classList.contains('erreur')) {
      champ.classList.toggle('erreur', !ok);
      el.setAttribute('aria-invalid', String(!ok));
    }
    return ok;
  };
  Object.keys(regles).forEach((n) => {
    const el = f.elements[n];
    el.addEventListener('input', () => { verifier(n, false); if (etat.classList.contains('err') && !f.querySelector('.champ.erreur')) msg(''); });
    el.addEventListener('blur', () => { if (el.value) verifier(n, true); });
  });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const erreurs = Object.keys(regles).filter((n) => !verifier(n, true));
    if (erreurs.length) {
      const champ = f.elements[erreurs[0]].closest('.champ');
      champ.classList.toggle('secoue', false); void champ.offsetWidth; champ.classList.add('secoue');
      f.elements[erreurs[0]].focus();
      return msg(t(erreurs[0]), 'err');
    }
    const b = f.querySelector('button[type=submit]');
    b.disabled = true; msg(t('envoi'));
    try {
      const r = await fetch('https://mygaragepro-verif.mrdigitalsolutions.workers.dev/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: d.nom, email: d.email, site: d.site, projet: 'MICI Compagnon',
          message: `[MICI Compagnon · ${d.sujet}${root.lang === 'en' ? ' · EN' : ''}]\n\n${d.message}`,
          duree: Date.now() - debut,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (j.ok) {
        f.reset(); msg('');
        f.querySelectorAll('.champ').forEach((c) => c.classList.toggle('valide', false));
        f.querySelectorAll('.champ').forEach((c) => c.classList.toggle('erreur', false));
        f.hidden = true; succes.hidden = false; succes.focus();
      } else msg(t(j.erreur === 'limite' ? 'limite' : 'echec'), 'err');
    } catch { msg(t('reseau'), 'err'); }
    b.disabled = false;
  });
  $('.form-nouveau').addEventListener('click', () => { succes.hidden = true; f.hidden = false; f.elements.nom.focus(); });
})();

/* ───── Captures : agrandir au clic (Échap, flèches, glisser ou clic à côté pour fermer) ───── */
(() => {
  const tels = $$('.tel').filter((t) => t.querySelector('img'));
  if (!tels.length || !window.HTMLDialogElement) return;
  const vues = [];
  tels.forEach((t) => {
    const img = t.querySelector('img');
    let i = vues.findIndex((v) => v.img.src === img.src);
    if (i < 0) { i = vues.length; vues.push({ img }); }
    t.dataset.vue = i;
  });
  const boite = document.createElement('dialog');
  boite.className = 'zoom-boite';
  boite.innerHTML = '<figure><img alt="" decoding="async"><figcaption></figcaption></figure><button type="button" class="zoom-prec">‹</button><button type="button" class="zoom-suiv">›</button><button type="button" class="zoom-fermer">×</button>';
  document.body.append(boite);
  const grande = $('img', boite), legende = $('figcaption', boite);
  const [prec, suiv, fermer] = $$('button', boite);
  const en = () => root.lang === 'en';
  let n = 0;
  function montrer(i) {
    n = (i + vues.length) % vues.length;
    const img = vues[n].img;
    grande.src = img.dataset.grand || img.src.replace('-430.', '-860.');
    boite.classList.toggle('zoom-papier', Boolean(img.dataset.grand));
    grande.alt = img.alt;
    legende.textContent = `${img.alt} · ${n + 1} / ${vues.length}`;
    prec.setAttribute('aria-label', en() ? 'Previous screenshot' : 'Capture précédente');
    suiv.setAttribute('aria-label', en() ? 'Next screenshot' : 'Capture suivante');
    fermer.setAttribute('aria-label', en() ? 'Close' : 'Fermer');
  }
  const etiquettes = () => tels.forEach((t) => t.setAttribute('aria-label', (en() ? 'Enlarge: ' : 'Agrandir : ') + t.querySelector('img').alt));
  etiquettes();
  document.addEventListener('langue-apres', etiquettes);
  tels.forEach((t) => {
    t.classList.add('zoomable');
    t.tabIndex = 0;
    t.setAttribute('role', 'button');
    const ouvrir = () => { montrer(+t.dataset.vue); boite.showModal(); };
    t.addEventListener('click', ouvrir);
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(); } });
  });
  prec.addEventListener('click', () => montrer(n - 1));
  suiv.addEventListener('click', () => montrer(n + 1));
  fermer.addEventListener('click', () => boite.close());
  boite.addEventListener('click', (e) => { if (e.target === boite) boite.close(); });
  boite.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') montrer(n - 1); else if (e.key === 'ArrowRight') montrer(n + 1); });
  let x0 = null;
  boite.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  boite.addEventListener('touchend', (e) => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 50) montrer(n + (d < 0 ? 1 : -1)); });
})();

const annee = $('#year'); if (annee) annee.textContent = String(Math.max(2026, new Date().getFullYear()));

/* ───── Animations : seulement sur ordinateur, sans mouvement réduit ───── */
if (root.classList.contains('anim')) {
  import('./anim.js').then((m) => m.demarrer()).catch(() => root.classList.add('anim-pret'));
}
