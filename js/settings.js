/* RÉGLAGES DE L'APPLICATION

   PROTOTYPE : true  = version prototype, SANS serveur. Tout fonctionne dans le navigateur (js/prototype.js),
                       les données restent sur l'appareil. Hébergement statique suffisant (GitHub Pages, double-clic sur index.html).
               false = version finale : l'application se connecte au serveur Node (npm start). */
const PROTOTYPE=true;

/* API_BASE : adresse du serveur (utilisée seulement si PROTOTYPE=false).
   - Laisser vide ("") quand le site est servi par le serveur Node lui-même (npm start).
   - Sur GitHub Pages, mettre l'adresse du serveur hébergé ailleurs, sans "/" final.
     Exemple : const API_BASE="https://school-management.onrender.com"; */
const API_BASE="";
