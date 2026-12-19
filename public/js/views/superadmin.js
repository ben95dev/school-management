/* VUES SUPER ADMIN : réseau d'établissements (liste, activation, création via le serveur).
   Expose : VIEWS.sahome, VIEWS.sacreate, ACTIONS.togschool, ACTIONS.addschool
   Utilise : SCHOOLS (liste serveur), api (api.js), fmtN, toast */
VIEWS.sahome = () => {
   const tot = SCHOOLS.reduce((a, s) => a + s.eleves, 0), act = SCHOOLS.filter(s => s.st === "Actif").length;
   return `<div class="card" style="background:linear-gradient(135deg,#1747e6,#6d3df0);color:#fff;border:0"><span style="opacity:.85">Établissements actifs</span><div class="big">${act} / ${SCHOOLS.length} écoles</div><span>${fmtN(tot)} élèves au total</span></div>
<div class="card"><b>Liste des écoles</b>${SCHOOLS.map((s, i) => `<div class="row" style="cursor:default"><span class="av" style="background:${COLORS[i % 6]};font-size:12px">${s.n.split(" ").filter(w => w.length > 2).slice(-2).map(w => w[0]).join("")}</span><span class="grow"><b>${s.n}</b><span class="mute">${s.type} · ${s.l} · ${s.cur}</span></span><span style="text-align:right"><b>${fmtN(s.eleves)} élèves</b><br><button class="pill ${s.st === "Actif" ? "ok" : "warn"}" style="border:0;cursor:pointer;margin-top:4px" data-a="togschool" data-v="${i}">${s.st}</button></span></div>`).join("")}</div>`
};
VIEWS.sacreate = () => `<div class="card"><h3 style="margin:0">Nouvelle école</h3>
<label for="en">Nom de l’établissement</label><input id="en" placeholder="Ex : École Les Palmiers"><label for="el">Quartier et ville</label><input id="el" placeholder="Ex : Kamenge, Bujumbura">
<label for="et">Type</label><select id="et"><option>Primaire</option><option>Collège</option><option>Lycée</option><option>Groupe</option></select>
<label for="ec">Devise</label><select id="ec"><option>BIF</option></select><button class="btn" data-a="addschool">Créer l’établissement</button></div>`+
   (S.created ? `<div class="card"><span class="pill ok">École créée</span><p><b>${S.created.n}</b><br>Compte administrateur : <b>${S.created.mat}</b><br>Mot de passe provisoire : <b>${S.created.pw}</b></p><p class="mute">Notez-le maintenant : il ne sera plus affiché. L’administrateur devra le changer à sa première connexion.</p></div>` : "");
const refreshSchools = async () => { SCHOOLS.splice(0, SCHOOLS.length, ...await api("/api/schools")); render() };
ACTIONS.togschool = async i => { const s = SCHOOLS[+i]; try { await api("/api/schools/" + s.id, "PATCH", { st: s.st === "Actif" ? "En pause" : "Actif" }); await refreshSchools() } catch (e) { toast(e.message) } };
ACTIONS.addschool = async () => {
   const g = i => document.getElementById(i).value.trim(); if (!g("en") || !g("el")) { toast("Renseignez le nom et la localisation de l’école."); return }
   try { const r = await api("/api/schools", "POST", { n: g("en"), l: g("el"), type: g("et"), cur: g("ec") }); S.created = { n: g("en"), mat: r.mat, pw: r.password }; await refreshSchools() } catch (e) { toast(e.message) }
};
