# Jom Balik

Application de révision du malais de Malaisie. Elle reprend les verbes, phrases et expressions de temps de l’exemple fourni, avec des QCM, des réponses écrites et des cartes mémoire. La progression est enregistrée localement sur l’appareil.

## Structure

| Fichier | Rôle |
| --- | --- |
| `index.html` | Interface |
| `assets/styles.css` | Mise en page et marges adaptées à l’iPhone |
| `assets/vocabulary.js` | Vocabulaire et traductions |
| `assets/app.js` | Exercices et progression |
| `manifest.webmanifest` et `assets/*.png` | Métadonnées d’installation et icônes |
| `sw.js` et `assets/register-sw.js` | Chargement hors ligne |

## Publier sur GitHub Pages

1. Place les fichiers de ce dossier à la racine de la branche `main` de ton dépôt GitHub, y compris `.nojekyll`.
2. Dans le dépôt, ouvre **Settings** → **Pages**.
3. Choisis **Deploy from a branch**, puis **main** et **/(root)**. Enregistre avec **Save**.
4. Une fois le déploiement terminé, ouvre l’adresse HTTPS affichée dans **Pages**. Pour un dépôt nommé `Jom-Balik`, elle ressemble à `https://TON-COMPTE.github.io/Jom-Balik/`.

[Documentation GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Installer sur iPhone

1. Ouvre le lien HTTPS dans Safari avec une connexion Internet.
2. Ouvre **Partager** et sélectionne **Sur l’écran d’accueil**.
3. Active **Ouvrir comme app web** si l’option s’affiche, puis touche **Ajouter**.
4. Lance **Jom Balik** depuis son icône une première fois avec Internet pour charger les fichiers. Pour vérifier le mode hors ligne, passe en mode avion et rouvre l’app depuis son icône.

[Guide iPhone d’Apple](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)

## Tester et mettre à jour

Depuis la racine, lance `python -m http.server 8000 --bind 127.0.0.1` et ouvre `http://localhost:8000/`.

Quand tu publies une modification, incrémente la version du cache dans `sw.js` et ajoute à la liste tout nouveau fichier nécessaire hors ligne. Si une ancienne version est ouverte, ferme ses onglets et fenêtres avant de relancer l’app pour activer la mise à jour.
