# Portfolio – Fatoumata Diakite (BTS SIO SLAM)

Site statique : HTML, CSS et JavaScript, sans framework. Ouvre `index.html` dans ton navigateur.

```
portfolio-fatou-final/
├── index.html
├── css/style.css
├── js/script.js
├── assets/images/   captures des 3 projets (.webp)
├── assets/icons/    favicon
└── assets/documents/cv.pdf   (provisoire : remplace-le par ton CV, même nom)
```

## Sections
Accueil · Parcours · Réalisations (3 fiches, 4 captures chacune) · Compétences (C1 à C6) · Veille (jumeau numérique, avec une démonstration) · Contact.

## Ce qu'il reste à compléter (surligné en beige)
- Les fiches des projets : période, cadre, contexte, ton rôle, difficultés, résultats, technologies, preuves.
- L'adresse e-mail, GitHub, LinkedIn (section Contact) et ton CV.
- Une fois un champ rempli, supprime `class="ph"` pour retirer le surlignage.

## Si le texte est trop grand ou trop petit
Dans `css/style.css`, première règle `html{font-size:80%...}` : mets 90 % pour agrandir, 75 % pour réduire.

## Compétences C1 à C6 (par projet)
- Dans chaque fiche, le bloc **« Compétences mobilisées »** liste les compétences du projet, avec ce qui a été fait. Les textes en beige sont à compléter avec **ton action précise**.
- L'attribut `data-skills="C3 C5"` sur chaque `<article class="fiche">` pilote tout le reste : pastilles des cartes, filtre, section Compétences, matrice et compteur de l'accueil. Retire un code si tu ne peux pas le justifier ; ajoute-en un seulement avec une preuve.
- La veille porte la compétence **C6** (`data-skills="C6"` sur la section Veille).
- Pour l'instant, **C2 et C4 ne sont justifiées par aucun projet** : à compléter avec tes stages ou tes documents de projet (tickets, planning).
- Ta liste de compétences techniques est conservée à part dans `competences-techniques.html`.

## Veille
- La démonstration du jumeau numérique est **simulée** (aucun vrai capteur) : le code est dans `js/script.js`, section 6. Sois prête à l'expliquer.
- Les sources de l'onglet « Sources » portent la date de consultation 09/12/2026 : **ouvre chaque lien avant l'oral** pour que ce soit vrai.

## Mettre en ligne
GitHub Pages : crée un dépôt, envoie le contenu du dossier à la racine, active Pages. L'adresse obtenue va dans le tableau de synthèse.
