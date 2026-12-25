# Vitrine @mmehermes1 (Vite + React)

## Tester sur votre ordinateur

Il faut Node.js 18 ou plus récent (nodejs.org). Dans un terminal ouvert dans ce dossier :

```bash
npm install
npm run dev
```

Ouvrez l'adresse affichée (http://localhost:5173). Pour la tester sur votre téléphone, sur le même Wi-Fi : `npm run dev -- --host`, puis ouvrez l'adresse « Network » qui s'affiche.

## Ajouter des articles depuis le téléphone (espace admin)

Une fois le site en ligne, ouvrez **`https://votre-site.vercel.app/#/admin`** sur votre téléphone (ajoutez-le à l'écran d'accueil pour y revenir vite). Après connexion : catégorie, sous-catégorie, marque, photos (jusqu'à 20, la 1re est la principale), titre, prix, description, puis **Voir l'aperçu** et **Publier**. L'article apparaît sur la vitrine en moins d'une minute, sans GitHub ni redéploiement. La liste « Articles en ligne » permet aussi d'en retirer un.

### Mise en place (une seule fois, sur vercel.com)

1. **Stockage des photos et des fiches** : dans votre projet Vercel, onglet **Storage** → **Create** → **Blob** → accès **Public** → **Connect** au projet. Vercel crée automatiquement les variables du stockage (`BLOB_STORE_ID`, ou `BLOB_READ_WRITE_TOKEN` selon la version) : n'y touchez pas.
2. **Variables d'environnement** : onglet **Settings** → **Environment Variables**, ajoutez :

| Nom | Valeur |
| --- | --- |
| `ADMIN_PASSWORD` | votre mot de passe admin (long, unique, jamais partagé) |
| `ADMIN_SECRET` | une longue chaîne aléatoire d'au moins 32 caractères (sert à signer la session) |
| `BLOB_STORE_ID` (ou `BLOB_READ_WRITE_TOKEN`) | créée automatiquement à l'étape 1 |

3. **Redéployez** une fois (onglet **Deployments** → **Redeploy**) pour que les variables soient prises en compte.

Ces variables restent côté serveur : aucune n'est préfixée par `VITE_`, donc aucune n'est envoyée au navigateur. Pour générer `ADMIN_SECRET`, vous pouvez taper dans la fenêtre noire :
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### Bon à savoir

- `npm run dev` affiche la vitrine mais pas l'espace admin (les fonctions serveur ne tournent que sur Vercel). Pour tout tester en local : `npm i -g vercel`, `vercel link`, `vercel env pull`, puis `vercel dev`.
- Les articles écrits à la main dans `data/catalogue.ts` s'ajoutent à ceux publiés depuis l'admin. Si le stockage n'est pas configuré ou ne répond pas, la vitrine affiche simplement ses messages « Nouveautés en préparation ».
- Catégories, sous-catégories et listes de marques se modifient toujours dans `data/catalogue.ts` (puis `git push`) : l'admin et la vérification côté serveur utilisent ces mêmes listes.

## Modèles de mise en page

Le site a trois modèles visuels (les fonctions sont identiques) :
- **A · Éditorial** (par défaut) : plaquette / magazine, crème, sable et terracotta.
- **B · Portfolio** : contrasté, fond sombre, esprit galerie.
- **Classique (v1)** : le modèle d'origine, inchangé.

**Menu latéral** (modèles Éditorial et Portfolio) : un appui sur la signature en haut à gauche ouvre le tiroir de navigation (rayons, sous-catégories, marques, Retours clients, contact). En modèle Classique (v1), la signature ramène simplement à l'accueil, comme avant.

**Changer le modèle de tout le monde** : dans `src/modele.tsx`, modifiez `MODELE_PAR_DEFAUT` (`"frame"`, `"portfolio"` ou `"classique"`), puis `git add .`, `git commit -m "Modele"`, `git push`.

**Comparer les modèles (développement / préprod uniquement)** : le sélecteur n'apparaît jamais en production.
- En local : `npm run dev`, puis ouvrez `http://localhost:5173/?modele=classique` (ou `portfolio`, `frame`).
- En préprod Vercel : `git checkout -b preprod`, `git push -u origin preprod`, puis ouvrez le lien « Preview » que Vercel affiche (onglet Deployments) en ajoutant `?modele=classique`. Revenez ensuite sur la branche principale avec `git checkout main`.

**Revenir entièrement au code du modèle v1** (branche de sauvegarde `backup/vitrine-v1`) :

```bash
git checkout backup/vitrine-v1 -- .
git rm -r src/modele.tsx src/modeles.css src/Editorial.tsx src/TiroirNavigation.tsx src/polices
git commit -m "Retour au modele v1"
git push
```

Une copie de secours complète existe aussi dans `Bureau\vitrine-vercel-sauvegarde-v1`.

## Personnaliser

- **Tout le contenu** est dans `data/catalogue.ts` : boutique, numéro WhatsApp, liens TikTok et Snapchat, marques, catégories, sous-catégories, articles et retours clients.
- **Photos** : déposez-les dans `public/images/` avec les mêmes noms (`produit-1-photo-1.jpg`…), ou bien indiquez d'autres noms dans `data/catalogue.ts`.
- **Image d'aperçu WhatsApp** : `public/images/apercu.jpg` (1200 × 630).

## Publier sur GitHub

Créez d'abord un dépôt vide sur github.com (bouton « New », nom : `vitrine-vercel`, sans README). Puis :

```bash
git init
git add .
git commit -m "Vitrine initiale"
git branch -M main
git remote add origin https://github.com/VOTRE-PSEUDO/vitrine-vercel.git
git push -u origin main
```

## Mettre en ligne sur Vercel

**Option A (depuis le site)** : sur vercel.com, choisissez « Add New… » puis « Project », importez le dépôt `vitrine-vercel` et cliquez sur « Deploy ». Vercel détecte Vite tout seul. Vous obtenez un lien `https://vitrine-vercel-xxxx.vercel.app`.

**Option B (en ligne de commande)** :

```bash
npm install -g vercel
vercel login
vercel --prod
```

Ensuite, chaque `git push` sur `main` met le site à jour automatiquement (option A).

## Partager

Collez le lien `*.vercel.app` dans WhatsApp. Chaque fiche a sa propre adresse, par exemple `…vercel.app/#/a/produit-1`, et un bouton « Partager ».
