# GestionRestaurant — Frontend Vue 3

Équipe IFM-30-9. Ce frontend communique avec le backend Express / Sequelize du projet GestionRestaurant : https://github.com/MouhssineChebab/GestionRestaurant

## Installation
```sh
npm ci
npm run dev
```
Le serveur backend doit fonctionner sur http://localhost:3000. Le proxy Vite redirige /backend vers ce serveur.
`npm run build` vérifie la compilation de production. Une publication en production nécessite de configurer un proxy ou une URL API et le routage SPA.

## Organisation
- src/views : accueil, connexion, inscription et CRUD.
- src/services : Axios, configuration des ressources et fonctions API.
- src/stores : gestion de l'authentification avec Pinia.
- src/main.js : routes Vue Router et vérification des autorisations.
- src/style.css : présentation responsive.

## Équipe
Compléter les noms, contributions, liens de pull requests et branches selon le travail réellement effectué.
