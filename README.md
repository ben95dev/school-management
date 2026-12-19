# School Management

Ouvrir `index.html` dans un navigateur (aucun serveur requis). Les données sont gardées dans le navigateur (localStorage).

## Connexion (mot de passe : 4 caractères minimum)
| Matricule | Rôle |
|---|---|
| SUP-… | Super administrateur (réseau d'écoles) |
| tout autre (ex. ADM-1) | Administrateur |
| ENS-… | Enseignant titulaire |
| SEC-… | Secrétariat |
| CMP-… | Comptable |
| ELV-2024-129 (onglet Élève / Parent) | Élève |
| PAR-2024-130 (onglet Élève / Parent) | Parent de l'élève ELV-2024-130 |

## Architecture
- `js/config.js` écoles (avec devise), rôles, menus, coefficients, frais
- `js/state.js` état S, registres VIEWS / ACTIONS, sauvegarde (save/load)
- `js/utils.js` formatage, calculs, aides partagées
- `js/views/*.js` un fichier par domaine : il déclare ses écrans (VIEWS.x) et ses actions (ACTIONS.x)
- `js/app.js` render(), événements (envoie vers ACTIONS), connexion

Flux : clic -> ACTIONS -> modifie S -> render() -> save() + la vue lit S.

Ajouter un écran : créer `js/views/xxx.js` avec `VIEWS.xxx=()=>...` et `ACTIONS.yyy=...`, l'ajouter dans index.html avant app.js, puis dans TABS ou MENU (config.js).
Brancher un serveur : remplacer save() et load() dans state.js par des appels API.

## Limites connues
Un seul jeu de données partagé entre écoles ; pas de vrai serveur ni de vrai contrôle des mots de passe.
