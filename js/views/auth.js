/* VUE CONNEXION : choix de l'école, onglets Personnel/Élève.
   Expose : loginView()
   Utilise : S, SCHOOLS */
function loginView() {
   const pers = S.loginTab === "pers";
   return `<header class="top"><h1>School Management</h1><p>Application de gestion scolaire</p></header>
<div class="login"><h2 style="margin:6px 0 2px">Bon retour !</h2><p class="mute" style="margin:0 0 12px">Connectez-vous pour accéder à votre espace.</p>
<div class="seg"><button class="${pers ? "on" : ""}" data-a="lt" data-v="pers">Personnel</button><button class="${pers ? "" : "on"}" data-a="lt" data-v="el">Élève / Parent</button></div>
<label for="sc">Choisir l’établissement</label><select id="sc">${SCHOOLS.map((s, i) => `<option value="${i}" ${s === S.school ? "selected" : ""}>${s.n} — ${s.l}</option>`).join("")}</select>
<label for="mat">Matricule</label><input id="mat" placeholder="${pers ? "Ex : ENS-2024-001" : "Ex : ELV-2024-128"}" autocomplete="username">
<label for="pw">Mot de passe</label><input id="pw" type="password" placeholder="4 caractères minimum" autocomplete="current-password">
<button class="btn" data-a="login">Se connecter</button>
<p class="mute" style="text-align:center">Le préfixe du matricule détermine le rôle :<br>ENS enseignant, SEC secrétariat, CMP comptable, ELV élève, PAR parent, SUP super administrateur, autre = administrateur.</p></div>`}
