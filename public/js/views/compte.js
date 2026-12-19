/* VUE MON COMPTE : mot de passe, biométrie, frais de scolarité et identifiants provisoires (admin).
   Expose : VIEWS.compte   Utilise : S.user, S.fee, S.creds ; actions chpw, enroll, setfee (api.js) */
VIEWS.compte = () => {
   const adm = S.user.role === "admin", pw = (i, l) => `<label for="${i}">${l}</label><input id="${i}" type="password">`;
   return backBtn() + `<div class="card"><b>${S.user.nom}</b><div class="mute">${ROLES[S.user.role]} · ${S.user.mat}</div><div class="mute">${S.school.n}</div></div>
<div class="card"><b>Changer mon mot de passe</b>${pw("p0", "Mot de passe actuel")}${pw("p1", "Nouveau mot de passe (8 caractères minimum)")}${pw("p2", "Confirmer")}<button class="btn" data-a="chpw">Enregistrer</button></div>
<div class="card"><b>Connexion biométrique</b><p class="mute">Utilisez l’empreinte ou le visage de cet appareil pour vous connecter sans mot de passe.</p><button class="btn alt" data-a="enroll">Activer sur cet appareil</button></div>`+
      (adm ? `<div class="card"><b>Frais de scolarité par trimestre (${S.school.cur})</b><label for="fee">Montant attendu par élève</label><input id="fee" inputmode="numeric" value="${S.fee}"><label for="due">Date limite de paiement (après : « En retard »)</label><input id="due" type="date" value="${S.due}"><button class="btn" data-a="setfee">Enregistrer</button></div>
<div class="card"><b>Identifiants provisoires à remettre</b>${(S.creds || []).length ? S.creds.map(c => `<div class="row" style="cursor:default"><span class="grow"><b>${c.mat}</b><span class="mute">${c.name}</span></span><b>${c.pw}</b></div>`).join("") + `<p class="mute">Chaque ligne disparaît quand la personne change son mot de passe.</p>` : `<p class="mute">Aucun identifiant en attente.</p>`}</div>` : "")
};
