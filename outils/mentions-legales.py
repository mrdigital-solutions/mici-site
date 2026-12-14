"""Génère public/mentions-legales.html (FR) et public/legal-notice.html (EN) pour le site MICI Compagnon.
Même contenu que les mentions de mrdigitalsolutions.fr, adapté au site de l'appli."""
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent / 'public'

MODELE = """<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{titre} — {appli}</title>
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="https://mici.mrdigitalsolutions.fr/{fichier}">
<link rel="icon" type="image/png" sizes="32x32" href="img/favicon-32.png">
<meta name="theme-color" content="#0f766e">
<style>
  @font-face {{ font-family: "Bricolage"; font-display: swap; font-weight: 600 800; src: url(fonts/bricolage-latin.woff2) format("woff2-variations"); }}
  @font-face {{ font-family: "Instrument"; font-display: swap; font-weight: 400 700; src: url(fonts/instrument-latin.woff2) format("woff2-variations"); }}
  *, *::before, *::after {{ box-sizing: border-box; }}
  body {{ margin: 0; background: #fcfbf7; color: #1d3937; font: 400 17px/1.7 "Instrument", system-ui, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }}
  main {{ width: min(760px, 100% - 40px); margin: 0 auto; padding: 48px 0 64px; }}
  .haut {{ display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 36px; }}
  a {{ color: #0f766e; }}
  .retour, .langue {{ display: inline-flex; align-items: center; gap: 8px; text-decoration: none; font-weight: 700; padding: 10px 16px; border-radius: 999px; border: 1px solid rgba(18,48,47,.18); background: #fff; color: #12302f; }}
  .retour:hover, .langue:hover {{ background: #12302f; color: #fff; }}
  h1 {{ font: 800 clamp(2rem, 6vw, 2.8rem)/1.05 "Bricolage", system-ui, sans-serif; letter-spacing: -.03em; color: #12302f; margin: 0 0 6px; }}
  .site {{ color: #4f6664; margin: 0 0 30px; }}
  h2 {{ font: 700 1.2rem/1.3 "Bricolage", system-ui, sans-serif; color: #12302f; margin: 28px 0 6px; }}
  p {{ margin: 0; }}
  section {{ padding: 4px 0 20px; border-bottom: 1px solid rgba(18,48,47,.1); }}
  footer {{ margin-top: 30px; font-size: 14.5px; color: #4f6664; }}
  :focus-visible {{ outline: 2.5px solid #0f766e; outline-offset: 3px; border-radius: 8px; }}
</style>
</head>
<body>
<main>
  <div class="haut">
    <a class="retour" href="./">← {retour}</a>
    <a class="langue" href="{autre_fichier}" hreflang="{autre_lang}" lang="{autre_lang}">{autre_libelle}</a>
  </div>
  <h1>{titre}</h1>
  <p class="site">{sous_titre}</p>
{sections}
  <footer>© 2026 MR Digital Solutions, {statut} · SIREN 834 059 453</footer>
</main>
</body>
</html>
"""

PAGES = [
    {
        'fichier': 'mentions-legales.html', 'lang': 'fr', 'appli': 'MICI Compagnon',
        'titre': 'Mentions légales', 'sous_titre': 'Site mici.mrdigitalsolutions.fr',
        'retour': 'Retour au site', 'statut': 'entrepreneur individuel',
        'autre_fichier': 'legal-notice.html', 'autre_lang': 'en', 'autre_libelle': 'English',
        'sections': [
            ('Éditeur et directeur de la publication', 'MR Digital Solutions, entrepreneur individuel. SIREN 834&nbsp;059&nbsp;453.'),
            ('Contact', 'E-mail&nbsp;: <a href="mailto:contact@mrdigitalsolutions.fr">contact@mrdigitalsolutions.fr</a>'),
            ('Hébergement', 'GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.'),
            ('Formulaire de contact', 'Cloudflare, Inc. et Google LLC (sous-traitants). Les messages servent uniquement à vous répondre et ne sont pas conservés sur le site.'),
            ('Cookies et données personnelles', 'Ce site ne dépose aucun cookie et n’utilise aucun outil de mesure d’audience. Les données saisies dans l’application restent sur votre téléphone&nbsp;: voir la <a href="https://mrdigitalsolutions.fr/confidentialite/mici-compagnon.html">politique de confidentialité de MICI Compagnon</a>.'),
            ('Avertissement', 'MICI Compagnon est un outil d’organisation personnelle. Il ne pose aucun diagnostic, n’est pas un dispositif médical et ne remplace pas l’avis de votre médecin ou de votre équipe soignante.'),
            ('Marques', 'Google Play et le logo Google Play sont des marques de Google LLC.'),
        ],
    },
    {
        'fichier': 'legal-notice.html', 'lang': 'en', 'appli': 'IBD Companion',
        'titre': 'Legal notice', 'sous_titre': 'Website mici.mrdigitalsolutions.fr',
        'retour': 'Back to the site', 'statut': 'sole proprietorship',
        'autre_fichier': 'mentions-legales.html', 'autre_lang': 'fr', 'autre_libelle': 'Français',
        'sections': [
            ('Publisher and publication director', 'MR Digital Solutions, sole proprietorship (France). SIREN 834&nbsp;059&nbsp;453.'),
            ('Contact', 'Email: <a href="mailto:contact@mrdigitalsolutions.fr">contact@mrdigitalsolutions.fr</a>'),
            ('Hosting', 'GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA.'),
            ('Contact form', 'Cloudflare, Inc. and Google LLC (processors). Messages are only used to reply to you and are not stored on the site.'),
            ('Cookies and personal data', 'This site sets no cookies and uses no audience measurement tool. The data you enter in the app stays on your phone: see the <a href="https://mrdigitalsolutions.fr/confidentialite/mici-compagnon.html">IBD Companion privacy policy</a> (in French).'),
            ('Disclaimer', 'IBD Companion is a personal organisation tool. It makes no diagnosis, is not a medical device and does not replace the advice of your doctor or care team.'),
            ('Trademarks', 'Google Play and the Google Play logo are trademarks of Google LLC.'),
        ],
    },
]

for p in PAGES:
    sections = '\n'.join(f'  <section><h2>{t}</h2><p>{c}</p></section>' for t, c in p['sections'])
    (RACINE / p['fichier']).write_text(MODELE.format(**{**p, 'sections': sections}), encoding='utf-8', newline='\n')
    print('écrit', p['fichier'])
