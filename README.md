# FAIRE Architecte — Site web

Site vitrine de **FAIRE Architecte**, atelier d'architecture HMONP basé à Reims, spécialisé dans la construction neuve, l'extension, la rénovation, le mobilier sur mesure et les projets ERP.

Construit avec [Jekyll](https://jekyllrb.com/) et un thème Minima personnalisé.

---

## Structure du projet

```
├── _config.yml          # Configuration Jekyll (titre, URL, plugins…)
├── _posts/              # Articles et projets du portfolio (Markdown)
├── _layouts/            # Templates HTML (page, post, portfolio…)
├── _includes/           # Composants réutilisables (header, footer, img…)
├── _data/               # Données JSON (dont responsive_images.json généré)
├── assets/
│   ├── css/             # Feuilles de style
│   ├── js/              # Scripts JavaScript
│   └── images/          # Images sources + dossier resized/ (généré)
├── scripts/
│   └── images.js        # Script Node.js de génération des vignettes
├── Gemfile              # Dépendances Ruby / Jekyll
└── package.json         # Dépendances Node.js
```

---

## Installation

### Prérequis communs

- **Ruby** ≥ 3.1
- **Bundler** (`gem install bundler`)
- **Node.js** ≥ 18 et **npm**

---

### Windows

1. Installer Ruby via [RubyInstaller](https://rubyinstaller.org/) (choisir la version **with DevKit**).  
   Lors de l'installation, cocher *Add Ruby executables to your PATH* et lancer `ridk install` en fin d'assistant.

2. Installer les dépendances Ruby :
   ```powershell
   gem install bundler
   bundle install
   ```

3. Installer Node.js depuis [nodejs.org](https://nodejs.org/), puis les dépendances npm :
   ```powershell
   npm install
   ```

   Si `npm run build:images` affiche ensuite *Could not load the "sharp" module using the win32-x64 runtime*, c'est que la version Windows de `sharp` n'a pas été installée (cas d'un `node_modules` créé sur un autre système). La réinstaller avec :
   ```powershell
   npm install --include=optional
   ```

> **WSL (Windows Subsystem for Linux) :** si vous utilisez un terminal WSL, les `node_modules` installés sous Windows natif ne sont pas accessibles. Relancez `npm install` depuis votre terminal WSL avant d'exécuter les scripts.

---

### macOS

1. Installer Ruby via [Homebrew](https://brew.sh/) (la version système est déconseillée) :
   ```bash
   brew install ruby
   echo 'export PATH="/opt/homebrew/opt/ruby/bin:$PATH"' >> ~/.zshrc
   source ~/.zshrc
   ```

2. Installer les dépendances Ruby :
   ```bash
   gem install bundler
   bundle install
   ```

3. Installer Node.js (via Homebrew ou [nodejs.org](https://nodejs.org/)), puis :
   ```bash
   npm install
   ```

---

### Linux (Debian / Ubuntu)

1. Installer Ruby et les outils de compilation :
   ```bash
   sudo apt update
   sudo apt install ruby-full build-essential zlib1g-dev
   echo 'export GEM_HOME="$HOME/gems"' >> ~/.bashrc
   echo 'export PATH="$HOME/gems/bin:$PATH"' >> ~/.bashrc
   source ~/.bashrc
   ```

2. Installer les dépendances Ruby :
   ```bash
   gem install bundler
   bundle install
   ```

3. Installer Node.js (via [NodeSource](https://github.com/nodesource/distributions) ou `nvm`), puis :
   ```bash
   npm install
   ```

---

## Générer les vignettes responsive

Le script redimensionne toutes les images de `assets/images/` en cinq largeurs (240, 480, 600, 800, 1200 px) au format WebP et écrit les chemins dans `_data/responsive_images.json`.

Deux réglages selon le nom du fichier :

| Nom du fichier | Exemples | Compression | Largeurs |
|---|---|---|---|
| contient `PLAN` ou `SANSPERTE` (majuscules ou minuscules) | `02_PLAN_RDC.jpg`, `ELEVATIONS_SANSPERTE.png` | WebP quasi sans perte | 240 → 1200, plus 1800 et 2400 si l'original est assez grand |
| tout le reste (photos, croquis, maquettes…) | `01_SALON_APRES.jpg` | WebP qualité 75 | 240 → 1200 |

La compression standard rend flous les traits fins des dessins techniques. **Tout plan, coupe, élévation ou façade doit donc avoir `PLAN` ou `SANSPERTE` dans son nom de fichier.** Exemples : `PLAN_COUPE.jpg`, `FACADE_SUD_SANSPERTE.png`. Attention, le mot est cherché n'importe où dans le nom : un fichier `PLANCHER.jpg` serait lui aussi traité comme un plan.

```bash
npm run build:images
```

Bon à savoir :

- **Le script recrée tout le dossier `resized/`** à chaque lancement. Seules les images réellement modifiées apparaissent comme changées dans Git, et le JSON est trié de la même façon sur Windows, macOS et Linux.
- **Noms de fichiers avec espaces, accents ou extension en majuscules** (`02 vue ensemble.png`, `04 Vue détail.png`, `IMAGE AVANT 01 .JPG`) : ils fonctionnent, car le script encode les adresses et reconnaît `.JPG` comme `.jpg`. Pour les nouveaux projets, préférer malgré tout des noms sans espaces ni accents.
- **Visionneuse :** au clic sur une image d'un projet, la visionneuse affiche la plus grande version WebP générée (1200 px pour les photos, jusqu'à 2400 px pour les plans), pas le fichier d'origine.
- **Arrêter `jekyll serve` avant de lancer le script**, puis le relancer ensuite. Sinon Jekyll peut reconstruire le site pendant que le script tourne et afficher d'anciennes données jusqu'au prochain redémarrage.

---

## Minifier les fichiers JavaScript

Génère les versions minifiées de `common.js`, `scripts.js` et `contact.js` (fichiers servis en production). À relancer après chaque modification de ces fichiers, avant de committer.

```bash
npm run build:minify-js
```

Les fichiers produits (`common.min.js`, `scripts.min.js`, `contact.min.js`) doivent être committés — ils sont servis directement par GitHub Pages.

---

## Ajouter un nouveau projet au portfolio

### 1. Préparer les images

Créer un sous-dossier dans `assets/images/projects/` portant le **slug** du projet (en minuscules, sans accents, sans espaces) :

```
assets/images/projects/nom-du-projet/
```

Y déposer toutes les images du projet en `.jpg` ou `.png`. Nommer les fichiers de façon claire, de préférence sans espaces ni accents (ex. `01_FACADE_AVANT.jpg`, `02_PLAN_RDC.jpg`…). Les dessins techniques (plans, coupes, élévations, façades dessinées) doivent contenir `PLAN` ou `SANSPERTE` dans leur nom, pour ne pas être rendus flous (voir « Générer les vignettes responsive »).

Pour les deux images de vignette (thumbnail), prévoir une version carrée suffixée `Vcarre` — ex. `01_FACADE_AVANTVcarre.jpg` — utilisée comme thumbnail de face sur la page portfolio.

---

### 2. Créer le fichier du projet

Copier un projet existant **de la même catégorie** et le renommer selon le format `AAAA-MM-JJ-NomDuProjet.markdown` :

| Catégorie | Projet à copier | Dossier de la copie |
|---|---|---|
| Constructions | `_posts/2025-01-06-Ancrer.markdown` | `_posts/` |
| Extensions | `_posts/2025-01-06-Articuler.markdown` | `_posts/` |
| Meubles | `_posts/2026-01-06-Façonner.markdown` | `_posts/` |
| Rénovations | `_posts/renovations/2026-01-06-Accueillir.markdown` | **`_posts/renovations/`** |
| Tertiaire / ERP | n'importe quel projet (ex. `Articuler`) | **`_posts/erp/`** (dossier à créer pour le premier projet) |

La date dans le nom de fichier détermine l'ordre d'affichage (du plus récent au plus ancien).

> **Projets de rénovation :** le fichier doit être placé dans `_posts/renovations/`. Une règle de `_config.yml` lui donne alors une adresse sans accent (`/portfolio/renovations/nom-du-projet`), tandis que la catégorie affichée reste « Rénovations ».
>
> **Ne pas recopier les lignes `redirect_from`** présentes dans Accueillir et Filtrer : elles redirigent les anciennes adresses de ces deux projets uniquement. Les supprimer dans la copie.
>
> **Projets Tertiaire / ERP :** le fichier doit être placé dans `_posts/erp/` et la catégorie écrite exactement `- Tertiaire / ERP` (fil d'Ariane : `name: "Tertiaire / ERP"`, `url: "/portfolio/erp/"`). Le projet obtient l'adresse `/portfolio/erp/nom-du-projet`. **Hors de ce dossier, le « / » du nom de catégorie casse l'adresse du projet** (et la construction du site en local sous Windows). La catégorie apparaît automatiquement dans les filtres du portfolio dès le premier projet publié.

---

### 3. Renseigner l'en-tête (front matter)

Ouvrir le fichier et modifier les champs entre les `---` :

```yaml
---
layout: post
title:  "Nom du projet"          # Titre affiché sur la page
slug: "nom-du-projet"            # Identifiant URL (minuscules, sans accents, sans espaces)
seo_title: "Nom – Description courte | FAIRE Architecte"
description: "Description meta pour le référencement (150-160 caractères)."
categories:
- Constructions                  # Une seule catégorie, écrite exactement : Constructions, Extensions, Rénovations, Meubles, Tertiaire / ERP
breadcrumbs:
  - name: "Accueil"
    url: "/"
  - name: "Portfolio"
    url: "/portfolio/"
  - name: "Constructions"        # Adapter à la catégorie
    url: "/portfolio/constructions/"  # Adapter : /extensions/, /renovations/, /meubles/
date: 2026-01-06 12:00:00 +0100  # Date du projet

# Vignettes sur la page portfolio
thumbnailback: "/assets/images/projects/nom-du-projet/01_IMAGE_PRINCIPALE.jpg"
thumbnailback-alt: "Voir le projet Nom – catégorie à Reims, FAIRE Architecte"
thumbnailfront: "/assets/images/projects/nom-du-projet/01_IMAGE_VCAREEVcarre.jpg"
thumbnailfront-alt: "Voir le projet Nom – catégorie à Reims, FAIRE Architecte"

# Détails affichés dans la fiche projet (laisser vide si non renseigné)
detail1a: "Maître d'ouvrage"
detail1b: "Privé"
detail2a: "Mission"
detail2b: "Esquisse"
detail3a: "Superficie"
detail3b: "100 m²"
detail4a: "Montant des travaux"
detail4b: "200 000 € HT"
detail5a: ""
detail5b: ""
detail6a: ""
detail6b: ""

# Textes de description (HTML autorisé pour le gras, les sauts de ligne…)
description1: "Premier paragraphe de description du projet."
description2: "Deuxième paragraphe de description du projet."

# Images (jusqu'à 18, affichées par rangées de 3 — laisser vide si non utilisée)
img1: "/assets/images/projects/nom-du-projet/01_IMAGE.jpg"
altimg1: "Description de l'image pour l'accessibilité"
captionimg1: "Légende affichée sous l'image"

img2: "/assets/images/projects/nom-du-projet/02_IMAGE.jpg"
altimg2: ""
captionimg2: "Légende image 2"

img3: ""
altimg3: ""
captionimg3: ""

# … répéter jusqu'à img18
---
```

- `altimg` : description de l'image pour Google et l'accessibilité (ex. « Cuisine après travaux – projet Éclore, Reims, FAIRE Architecte »).
- `captionimg` : légende visible sous l'image.

Le corps du fichier (après le second `---`) contient le HTML de mise en page — **ne pas le modifier** si vous vous basez sur un projet existant de la même structure.

---

### 4. Générer les vignettes responsive

Après avoir déposé les images, lancer le script de génération :

```bash
npm run build:images
```

Cela crée les versions redimensionnées dans `assets/images/resized/` et met à jour `_data/responsive_images.json`. **Ces fichiers doivent être inclus dans le commit.**

---

### 5. Vérifier en local

```bash
bundle exec jekyll serve
```

Ouvrir `http://localhost:4000/portfolio/` pour vérifier que le projet apparaît bien dans la bonne catégorie, et `http://localhost:4000/portfolio/<catégorie>/<slug>` pour contrôler la page de détail (ex. `http://localhost:4000/portfolio/renovations/eclore`).

---

### 6. Publier

```bash
git add .
git commit -m "Ajout du projet Nom du projet"
git push origin main
```

Le site se met en ligne automatiquement en 1 à 2 minutes via GitHub Actions.

---

## Lancer le site en local

```bash
bundle exec jekyll serve
```

Le site est alors accessible sur `http://localhost:4000`.

La première construction prend plusieurs minutes (environ 3 minutes, à cause de la minification). Le site est reconstruit automatiquement à chaque fichier modifié, ce qui prend aussi quelques minutes. Pour arrêter le serveur : `Ctrl + C` dans le terminal.

---

## Build complet (images + JS + Jekyll)

```bash
npm run build
```

---

## Publier le site (commit + push → mise en ligne automatique)

Le site est hébergé sur **GitHub Pages** et se déploie automatiquement à chaque push sur la branche `main` via une GitHub Action (`.github/workflows/pages-with-encryption.yml`).

> **Important :** la GitHub Action ne génère pas les vignettes. Si vous avez ajouté ou modifié des images, pensez à exécuter `npm run build:images` **avant** de committer, afin d'inclure les fichiers `assets/images/resized/` et `_data/responsive_images.json` dans le commit.

### Via la ligne de commande

```bash
# 1. Vérifier les fichiers modifiés
git status

# 2. Ajouter les fichiers à committer
git add .

# 3. Créer le commit
git commit -m "Description des modifications"

# 4. Pousser sur GitHub
git push origin main
```

### Via GitHub Desktop

[GitHub Desktop](https://desktop.github.com/) est une interface graphique officielle qui simplifie les opérations Git.

1. Ouvrir GitHub Desktop — les fichiers modifiés apparaissent automatiquement dans le panneau de gauche.
2. Cocher les fichiers à inclure dans le commit (par défaut tous sont cochés).
3. En bas à gauche, renseigner un **titre de commit** (champ *Summary*) et, si besoin, une description.
4. Cliquer sur **Commit to main**.
5. Cliquer sur **Push origin** (bouton en haut à droite) pour envoyer les modifications sur GitHub.

### Ce qui se passe ensuite

Une fois le push effectué, GitHub Actions déclenche automatiquement le pipeline suivant :

1. **Build Jekyll** — génère le site statique dans `_site/`
2. **Déploiement** — le site compilé est publié sur GitHub Pages

La mise en ligne prend généralement **1 à 2 minutes**. L'avancement est visible dans l'onglet **Actions** du dépôt GitHub : une seule ligne « Deploy Jekyll with GitHub Pages/Encryption » apparaît par envoi. Verte, le site est à jour ; rouge, la publication a échoué et le site en ligne n'a pas changé. Le site est accessible à l'adresse configurée dans `_config.yml` (`url: "https://faire-architecte.com"`).
