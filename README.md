# Trouvé / Perdu

Application web de petites annonces d'objets perdus ou trouvés sur un campus.

## Prérequis
- Node.js 18 ou plus
- MongoDB en local (port 27017)

## Installation
```bash
cd backend
npm install
copy .env.example .env
```

## Variables d'environnement (`backend/.env`)
| Variable | Rôle | Exemple |
|---|---|---|
| PORT | Port du serveur | 3000 |
| MONGO_URI | URL de connexion MongoDB | mongodb://localhost:27017/trouve-perdu |

## Préparation de la base
Démarrer MongoDB. La base et la collection sont créées automatiquement au premier ajout.

## Lancement
```bash
cd backend
npm start
```
API sur http://localhost:3000. Dans un autre terminal, depuis la racine :
```bash
npx serve frontend
```

## Tableau de tests
| N° | Test | Résultat attendu | Résultat obtenu |
|---|---|---|---|
| 1 | Créer une annonce valide | 201, statut actif | |
| 2 | Titre fait d'espaces | 400 | |
| 3 | Date invalide ou future | 400 | |
| 4 | Imposer un statut à la création | 400 | |
| 5 | Recherche + filtres combinés | Tous les critères respectés | |
| 6 | Modifier le lieu (annonce active) | 200, valeur enregistrée | |
| 7 | Modifier le type | 400 | |
| 8 | Supprimer une annonce active | 409 | |
| 9 | Déclarer une restitution | 200, date enregistrée | |
| 10 | Deuxième restitution | 409 | |
| 11 | Modifier une annonce restituée | 409 | |
| 12 | Supprimer une annonce restituée | 204 | |
| 13 | Identifiant valide inexistant | 404 | |
| 14 | Identifiant mal formé | 400 | |
| 15 | Redémarrer le backend | Données conservées | |