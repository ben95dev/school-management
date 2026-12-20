/* VUE CADRE : en-tête commun à tous les écrans connectés.
   Expose : header()
   Utilise : S, TABS, ROLES */
function header(){const t=TABS[S.user.role].find(x=>x[0]===S.tab);
return `<header class="top"><div style="display:flex;justify-content:space-between;align-items:start"><div><h1>${["home","moi","sahome"].includes(S.tab)?"Bonjour, "+S.user.nom:t?t[2]:(TITLES[S.tab]||"")}</h1><p>${S.user.role==="super"?"Réseau d’établissements · toutes les écoles":S.school.n+" · "+S.school.l}</p></div><span><button class="pill" style="border:0;cursor:pointer" data-a="go" data-v="compte">Mon compte</button> <button class="pill" style="border:0;cursor:pointer" data-a="logout">Quitter</button></span></div><p>${ROLES[S.user.role]}</p></header>`}
