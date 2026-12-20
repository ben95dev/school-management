/* VUE VALIDATION DES BULLETINS : l'enseignant titulaire vérifie puis verrouille une classe.
   Expose : VIEWS.valid, ACTIONS.lock
   Utilise : avg, dec (utils), S.locked (lu aussi par la saisie des notes dans app.js) */
VIEWS.valid=()=>{const c=S.cls==="Tous"?CLASSES[0]:S.cls,ss=S.students.filter(s=>s.cls===c).sort((a,b)=>avg(b)-avg(a)),lk=S.locked[c],m=ss.length?ss.reduce((a,s)=>a+avg(s),0)/ss.length:0;
return backBtn()+`<div class="chips">${CLASSES.map(x=>`<button class="${x===c?"on":""}" data-a="cls2" data-v="${x}">${x}</button>`).join("")}</div>
<div class="grid2"><div class="card"><span class="mute">Moyenne de la classe</span><div class="big">${dec(m)}</div></div><div class="card"><span class="mute">Élèves</span><div class="big">${ss.length}</div></div></div>
<div class="card">${ss.length?ss.map((s,i)=>`<div class="row" data-a="bullof" data-v="${s.id}" role="button" tabindex="0"><span class="av" style="background:${COLORS[s.id%6]}">${ini(s)}</span><span class="grow"><b>${s.nom} ${s.pre}</b><span class="mute">Rang ${i+1}${i?"":" (1er)"}</span></span><span style="text-align:right"><b>${dec(avg(s))} / 20</b><br><span class="pill ok">Vérifié</span></span></div>`).join(""):`<p class="mute">Aucun élève dans cette classe.</p>`}</div>
${lk?`<div class="card"><span class="pill ok">Bulletins validés définitivement</span><p class="mute">Les notes de ${c} ne sont plus modifiables.</p></div>`:`<button class="btn" data-a="lock" data-v="${c}">Valider définitivement</button><p class="mute">Après validation, les notes de cette classe ne pourront plus être modifiées.</p>`}<button class="btn alt" data-a="go" data-v="notes">Saisir ou corriger des notes</button>`};
ACTIONS.lock=c=>{S.locked[c]=true;logAct("Bulletins de "+c+" validés");toast("Bulletins de "+c+" validés.")};
