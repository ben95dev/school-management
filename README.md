# School Management (application complète)

## Démarrage
1. Installer Node.js 18 ou plus.
2. Dans ce dossier : `npm install` puis `npm start`.
3. Ouvrir http://localhost:3000

Au premier démarrage, le serveur crée `data/INITIAL_ACCOUNTS.txt` avec un compte par école
(ADM-001) et le super administrateur (SUP-001). Les mots de passe sont provisoires : il faut les changer à la première connexion.

##Écoles et statuts
- 4 écoles de Bujumbura : Rohero, Ngagara, Kamenge, Kinindo. Une seule devise : le franc burundais (BIF).
- Statuts de paiement : Payé (frais complets versés), En attente (versement partiel ou date limite non dépassée), En retard (rien versé après la date limite). L'administrateur règle les frais et la date limite dans Mon compte.
- Si vous avez déjà lancé une version précédente, supprimez le dossier `data/` avant de relancer pour obtenir ces 4 écoles.

## Comptes et rôles
- SUP-001 : super administrateur (crée et met en pause les écoles, choisit la devise BIF, FCFA ou DA).
- ADM-001 : administrateur de chaque école. Il voit dans Mon compte les identifiants provisoires des comptes créés
  (élèves ELV-…, parents PAR-…, personnel ENS/SEC/CMP-…) et fixe les frais de scolarité.
- Un élève ou parent n'est connecté qu'avec l'onglet « Élève / Parent » et ne reçoit que ses propres données.

## Ce qui est réel
- Mots de passe hachés (scrypt), sessions signées (12 h), blocage après 5 essais ratés en 10 minutes.
- Données séparées par école, droits d'écriture par rôle (le serveur filtre, pas seulement l'interface).
- Mot de passe oublié : code à 6 chiffres valable 15 minutes, écrit dans `data/outbox.log`.
- QR code de chaque reçu, qui ouvre `/verify/<école>/<n° de reçu>` (page publique de vérification).
- Biométrie : l'empreinte ou le visage (WebAuthn) déverrouille un jeton propre à l'appareil. HTTPS ou localhost requis.

## À faire avant une vraie mise en production
- Envoi réel des codes par SMS ou e-mail : brancher un fournisseur à l'endroit où `outbox.log` est écrit (server.js, route /api/forgot).
- Servir en HTTPS, définir `NODE_ENV=production` (le code de réinitialisation n'est alors plus renvoyé à l'écran).
- Sauvegarder régulièrement `data/db.json`. Ce stockage convient à quelques écoles ; au-delà, passer à PostgreSQL.
- La vérification de la biométrie est faite sur l'appareil, pas par le serveur.

## Structure
- server/server.js : API et fichiers statiques
- public/index.html, css/, js/config.js, state.js, utils.js, api.js, views/*.js, app.js : interface (voir les en-têtes de fichiers)
