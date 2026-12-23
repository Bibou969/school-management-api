# API Backend — Gestion École & Formations

## 1. Présentation du projet

**API Gestion École & Formations** est une API REST développée avec Node.js, Express et TypeScript. Elle permet de gérer les principales activités d'un établissement de formation : les étudiants, les formateurs, les formations, les inscriptions et les paiements.

Le projet intègre également une authentification sécurisée avec JWT, un système de validation des données avec Zod, une pagination des résultats, une fonctionnalité de génération de descriptions de formations grâce à l'intelligence artificielle Gemini et un système de vérification des paiements par signature HMAC-SHA256.

## 2. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Node.js | Environnement d'exécution |
| Express.js | Framework backend |
| TypeScript | Typage et structuration du code |
| SQLite | Base de données |
| better-sqlite3 | Communication avec SQLite |
| JWT | Authentification et sécurisation |
| Zod | Validation des données |
| Gemini API | Génération de descriptions de formations |
| HMAC-SHA256 | Vérification des signatures de paiement |
| Swagger / OpenAPI | Documentation de l'API |

## 3. Fonctionnalités principales

- **Authentification :** inscription et connexion des utilisateurs avec JWT.
- **Gestion des étudiants :** création, consultation, modification et suppression des étudiants.
- **Gestion des formateurs :** administration des informations des formateurs.
- **Gestion des formations :** création, consultation, modification et suppression des formations.
- **Gestion des inscriptions :** inscription des étudiants aux formations et suivi de leur statut.
- **Pagination :** affichage des données par pages.
- **Intelligence artificielle :** génération automatique de descriptions de formations avec Gemini.
- **Gestion des paiements :** réception et vérification des notifications de paiement grâce à HMAC-SHA256.
- **Documentation interactive :** consultation et test des endpoints avec Swagger UI.

## 4. Installation et configuration

### Prérequis

Avant de commencer, assurez-vous de disposer des éléments suivants :

- Node.js et npm
- Git
- Un éditeur de code (Visual Studio Code recommandé)
- Une clé API Google Gemini pour la génération IA

### Étape 1 — Accéder au dossier backend

```bash
cd backend
```

### Étape 2 — Installer les dépendances

```bash
npm install
```

### Étape 3 — Configurer les variables d'environnement

Copiez le fichier d'exemple :

```bash
cp .env.example .env
```

Configurez ensuite les variables nécessaires dans le fichier `.env`, notamment :

- Le port du serveur.
- Le secret JWT.
- Le secret HMAC du webhook.
- La clé API Gemini.
- L'URL du fournisseur IA.
- Le nom du modèle Gemini.

**Important :** ne partagez jamais votre fichier `.env` et ne publiez pas vos clés secrètes sur GitHub.

### Étape 4 — Vérifier le typage TypeScript

```bash
npm run typecheck
```

### Étape 5 — Initialiser la base de données

```bash
npm run seed
```

Cette commande permet de préparer les données initiales nécessaires aux tests, selon le script de seed du projet.

### Étape 6 — Démarrer le serveur en développement

```bash
npm run dev
```

L'API sera accessible à l'adresse :

```text
http://localhost:3000
```

## 5. Documentation Swagger

La documentation interactive de l'API est accessible depuis :

```text
http://localhost:3000/api/docs
```

Swagger UI permet de consulter les endpoints, leurs paramètres, les formats de requêtes et les réponses attendues, ainsi que d'effectuer directement des tests sur l'API.

## 6. Tests avec Postman

Les endpoints peuvent également être testés avec Postman.

Adresse de base :

```text
http://localhost:3000/api/v1
```

Pour tester les routes protégées, il faut d'abord se connecter afin d'obtenir un token JWT, puis l'utiliser dans l'en-tête Authorization avec le type Bearer Token.

## 7. Sécurité

L'API intègre plusieurs mécanismes de