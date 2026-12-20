# School Management (application complète)

## Démarrage
1. Installer Node.js 18 ou plus.
2. Dans ce dossier : `npm install` puis `npm start`.
3. Ouvrir http://localhost:3000

Au premier démarrage, le serveur crée `data/INITIAL_ACCOUNTS.txt` avec un compte par école
(ADM-001) et le super administrateur (SUP-001). Les mots de passe sont provisoires : il faut les changer à la première connexion.

## Mettre en ligne avec GitHub
GitHub garde le code, et GitHub Pages peut afficher l'interface (index.html est à la racine). Mais Pages ne sait pas exécuter le serveur Node : la connexion, les comptes et les données ont besoin d'un serveur hébergé ailleurs.
1. Envoyer tout le dossier sur GitHub (le `.gitignore` empêche d'envoyer `.env`, `data/` et `node_modules/`).
2. Héberger le serveur (Render, Railway, Fly.io ou un VPS) : commande `npm install` puis `npm start`, avec les variables `NODE_ENV=production`, `ALLOWED_ORIGINS=https://VOTRE-COMPTE.github.io` (sans chemin ni « / » final) et celles de `.env.example`.
   Le dossier `data/` doit être sur un disque qui persiste (disque persistant ou volume), sinon les données disparaissent à chaque redémarrage.
3. Dans `js/settings.js`, mettre l'adresse du serveur : `const API_BASE="https://votre-serveur.exemple.com";` puis envoyer la modification sur GitHub.
4. GitHub : Settings, Pages, Deploy from a branch, branche main, dossier /(root).
Alternative plus simple : héberger tout (interface et serveur) sur le même service et laisser `API_BASE` vide ; GitHub ne sert alors qu'à stocker le code.

## Écoles et statuts
- 4 écoles de Bujumbura : Rohero, Ngagara, Kamenge, Kinindo. Une seule devise : le franc burundais (BIF).
- Statuts de paiement : Payé (frais complets versés), En attente (versement partiel ou date limite non dépassée), En retard (rien versé après la date limite). L'administrateur règle les frais et la date limite dans Mon compte.
- Si vous avez déjà lancé une version précédente, supprimez le dossier `data/` avant de relancer pour obtenir ces 4 écoles.

## Navigation entre les pages
Toutes les pages sont reliées : le bouton « Retour » (et le bouton retour du navigateur) revient à la page précédente, et on peut ouvrir une page directement avec son adresse, par exemple `#hist`, après connexion.
- Tableau de bord : les tuiles « Paiements reçus », « En attente » et « En retard » ouvrent les rapports ou l'historique déjà filtré, et chaque classe ouvre la liste de ses élèves.
- Fiche élève : actions rapides (enregistrer un paiement, voir le bulletin, saisir des notes, générer une attestation, appeler le parent). Le formulaire de paiement s'ouvre avec l'élève déjà choisi.
- Historique des paiements et rapports : un élève ouvre sa fiche, « Encaisser » ouvre le paiement. Après un paiement, le reçu renvoie à la fiche et au suivi.
- Notes, validation des bulletins, bulletins, attestations, classes et dossiers sont reliés dans les deux sens.
Le code de la navigation est dans `js/nav.js`.

## Mots de passe
- Chacun change son mot de passe dans Mon compte (8 caractères minimum, ancien mot de passe demandé). Ses autres sessions ouvertes sont fermées.
- Oubli : soit un code SMS ou e-mail (Mot de passe oublié), soit l'administrateur remet le compte à l'état initial : bouton « Réinitialiser » sur la fiche d'un élève (élève ou parent), dans la liste du personnel, ou par matricule dans Mon compte.
  Le compte reçoit un nouveau mot de passe provisoire (affiché une fois à l'administrateur), toutes ses sessions sont fermées et la personne doit en choisir un nouveau dès la connexion.
- Le super administrateur remet de la même façon le compte administrateur d'une école (bouton « Réinit. admin »).
- Le mot de passe d'origine n'est jamais conservé en clair : « état initial » signifie un nouveau mot de passe provisoire, pas l'ancien.

## Règle des matricules (le préfixe détermine le rôle)
| Préfixe | Rôle |
|---|---|
| ENS | Enseignant |
| SEC | Secrétariat |
| CMP | Comptable |
| ELV | Élève |
| PAR | Parent |
| SUP | Super administrateur |
| autre | Administrateur (ex. ADM-001) |

Exception : l'identifiant du super administrateur défini dans `SUPER_ID` (ici `IBI686057`) est reconnu comme super administrateur même s'il ne commence pas par SUP.
- À l'écran de connexion, le rôle est reconnu pendant la saisie du matricule : l'onglet se règle tout seul et le choix d'école disparaît pour le super administrateur. On ne peut plus se tromper d'onglet.
- Le serveur applique la même règle (`roleOf` dans `server/server.js`) et refuse un compte dont le préfixe et le rôle ne correspondent pas.

## Deux versions : prototype et finale
Le réglage `PROTOTYPE` dans `js/settings.js` choisit le mode :
- `PROTOTYPE=true` (prototype) : aucun serveur. L'application simule le serveur dans le navigateur (`js/prototype.js`) et garde les données sur l'appareil. Ouvrez `index.html` ou hébergez les fichiers sur GitHub Pages. Un badge orange « Mode prototype » s'affiche.
- `PROTOTYPE=false` (finale) : l'application se connecte au serveur Node (`npm start`), avec mots de passe hachés, sessions signées et envoi de codes par SMS ou e-mail. Si le site est hébergé à part du serveur, renseignez aussi `API_BASE`.

Comptes du prototype : super admin `IBI686057` / `Ir68605786#` (onglet Super admin) ; administrateur d'une école `ADM-001` / `Admin2026#` ; personnel, élèves et parents de la 1re école `Demo2026#` (ex. `ENS-2024-001`, `SEC-2024-003`, `CMP-2024-002`, `ELV-2024-128`, `PAR-2024-128`). Biométrie, SMS et QR des reçus ne sont disponibles qu'avec le serveur. Pour repartir de zéro, videz les données du site dans le navigateur.

## Super administrateur par défaut
Le serveur crée automatiquement, à chaque démarrage, le compte super administrateur :
- Identifiant ou matricule : `IBI686057`
- Mot de passe : `Ir68605786#`

Ces valeurs sont intégrées au serveur (`server/server.js`) : aucun réglage n'est nécessaire, même sur un hébergeur. Si `SUPER_ID` et `SUPER_PASSWORD` sont définis dans `.env` ou dans les variables de l'hébergeur, ils ont priorité. Si le mot de passe d'un compte existant diffère, il est remis à jour au démarrage, et les anciens comptes super admin (ex. `SUP-001`) sont supprimés.
Pensez à changer le mot de passe dans « Mon compte » si le projet est partagé, car il est visible dans le code. **Ne mettez jamais `.env` sur GitHub.**

Connexion du super administrateur : onglet « Super admin » de l'écran de connexion, sans choisir d'école (il crée et gère toutes les écoles). Pour un mot de passe oublié, choisir « Super administrateur (aucune école) » dans la liste.

## Chaîne de droits
1. Le super administrateur crée les écoles et désigne leur responsable (nom, téléphone, e-mail), ou ajoute un autre administrateur à une école existante. Il ne voit pas les données internes des écoles.
2. Le responsable (administrateur) crée les comptes du personnel et choisit leur rôle : enseignant, secrétariat ou comptable.
3. Chaque membre du personnel ne voit et ne fait que ce que son rôle permet, contrôlé par le serveur :
   - comptable : paiements, historique et rapports, sans les notes ni le personnel ;
   - enseignant : élèves, notes et validation des bulletins, sans les paiements ni le personnel ;
   - secrétariat : élèves, dossiers, attestations, listes, bulletins, sans les paiements ni le personnel ;
   - élève et parent : uniquement leurs propres données.

## Comptes et rôles
- Super administrateur (IBI686057 avec le `.env` fourni, sinon SUP-001 aléatoire) : crée et met en pause les écoles, désigne leurs responsables.
- ADM-001 : administrateur de chaque école. Il voit dans Mon compte les identifiants provisoires des comptes créés
  (élèves ELV-…, parents PAR-…, personnel ENS/SEC/CMP-…) et fixe les frais de scolarité.
- Un élève ou parent n'est connecté qu'avec l'onglet « Élève / Parent » et ne reçoit que ses propres données.

## Ce qui est réel
- Mots de passe hachés (scrypt), sessions signées (12 h), blocage après 5 essais ratés en 10 minutes.
- Données séparées par école, droits d'écriture par rôle (le serveur filtre, pas seulement l'interface).
- Mot de passe oublié : code à 6 chiffres valable 15 minutes, envoyé par SMS (Twilio ou Africa's Talking), sinon par e-mail (SMTP), sinon écrit dans `data/outbox.log`.
  La réponse est identique que le matricule existe ou non. Le numéro vient de la fiche du parent (élève et parent), du formulaire du personnel, ou de « Mon compte ».
  Sans contact enregistré, l'administrateur donne un mot de passe provisoire (Mon compte).
- QR code de chaque reçu, qui ouvre `/verify/<école>/<n° de reçu>` (page publique de vérification).
- Biométrie : l'empreinte ou le visage (WebAuthn) déverrouille un jeton propre à l'appareil. HTTPS ou localhost requis.

## Activer l'envoi des codes
1. Copier `.env.example` en `.env`, puis remplir UN fournisseur SMS (Twilio : SID, jeton, numéro expéditeur ; ou Africa's Talking : identifiant, clé API) et/ou le SMTP.
2. Vérifier auprès du fournisseur qu'il couvre le Burundi (indicatif +257) et que l'expéditeur est autorisé.
3. Relancer `npm start`. Chaque administrateur renseigne son propre numéro dans Mon compte.
Sans `.env`, rien ne part : les codes restent dans `data/outbox.log`.

## À faire avant une vraie mise en production
- Tester l'envoi avec vos vrais identifiants (je l'ai vérifié seulement avec de faux serveurs de fournisseurs).
- Servir en HTTPS, définir `NODE_ENV=production` (le code de réinitialisation n'est alors plus renvoyé à l'écran).
- Sauvegarder régulièrement `data/db.json`. Ce stockage convient à quelques écoles ; au-delà, passer à PostgreSQL.
- La vérification de la biométrie est faite sur l'appareil, pas par le serveur.

## Structure
- index.html, css/, js/ : l'interface, à la racine du projet (js/settings.js = adresse du serveur)
- server/server.js : l'API (et, en local, le service de l'interface)
- .env.example : réglages du serveur (SMS, e-mail, origines autorisées)
