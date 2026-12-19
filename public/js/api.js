/* API : communication avec le serveur (session, sauvegarde, connexion, biométrie).
   Expose : api(), save(), boot(), applyData(), flash() et les ACTIONS d'authentification
   Utilise : S, SCHOOLS, CLASSES, FEE, TABS, render(), toast() */
const API = { tok: null }, KEYS = ["students", "pays", "trim", "staff", "grades", "classes", "locked", "fee", "due", "log"];
async function api(p, m = "GET", b) {
   const r = await fetch(p, { method: m, headers: { "Content-Type": "application/json", ...(API.tok ? { Authorization: "Bearer " + API.tok } : {}) }, body: b ? JSON.stringify(b) : undefined });
   let d = {}; try { d = await r.json() } catch (e) { } if (!r.ok) throw new Error(d.error || "Erreur serveur (" + r.status + ")"); return d
}
function flash(t) { const e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.textContent = t; document.getElementById("app").appendChild(e); setTimeout(() => e.remove(), 2500) }
let timer;
function save() {
   if (!API.tok || !S.user || S.user.must || !["admin", "sec", "cmp", "ens"].includes(S.user.role)) return; clearTimeout(timer);
   timer = setTimeout(() => { const p = {}; KEYS.forEach(k => p[k] = S[k]); api("/api/data", "PUT", p).then(r => { if (r.creds) S.creds = r.creds }).catch(e => flash(e.message)) }, 350)
}
function applyData(d) { if (!d) return; KEYS.forEach(k => { if (d[k] !== undefined) S[k] = d[k] }); CLASSES.splice(0, CLASSES.length, ...S.classes.map(c => c.nom)); FEE = S.fee || FEE; S.creds = d.creds || []; S.cls = "Tous" }
function startSession(d) {
   API.tok = d.token; sessionStorage.setItem("sm.tok", d.token); const sc = SCHOOLS.find(s => s.id === d.user.school); if (sc) S.school = sc;
   S.user = { nom: d.user.nom, role: d.user.role, mat: d.user.mat, must: d.user.must }; applyData(d.data); S.tab = TABS[S.user.role][0][0]; render()
}
async function boot() {
   try { SCHOOLS.splice(0, SCHOOLS.length, ...await api("/api/schools")); S.school = SCHOOLS[0]; const t = sessionStorage.getItem("sm.tok"); if (t) { API.tok = t; startSession(await api("/api/me")) } }
   catch (e) { sessionStorage.removeItem("sm.tok"); API.tok = null } render()
}
const val = i => document.getElementById(i).value;
ACTIONS.login = async () => { try { startSession(await api("/api/login", "POST", { school: val("sc"), mat: val("mat"), password: val("pw"), tab: S.loginTab })) } catch (e) { toast(e.message) } };
ACTIONS.logout = () => { sessionStorage.removeItem("sm.tok"); location.reload() };
ACTIONS.lmode = v => { S.lmode = v; render() };
ACTIONS.forgot = async () => { try { const d = await api("/api/forgot", "POST", { school: val("sc"), mat: val("mat") }); S.lmode = "reset"; toast(d.message + (d.code ? " Code (mode démo) : " + d.code : "")) } catch (e) { toast(e.message) } };
ACTIONS.doreset = async () => { try { await api("/api/reset", "POST", { school: val("sc"), mat: val("mat"), code: val("cd"), password: val("p1") }); S.lmode = "login"; toast("Mot de passe modifié. Connectez-vous.") } catch (e) { toast(e.message) } };
ACTIONS.chpw = async () => {
   if (val("p1") !== val("p2")) { toast("Les deux mots de passe ne sont pas identiques."); return }
   try { await api("/api/password", "POST", { old: val("p0"), password: val("p1") }); S.user.must = false; toast("Mot de passe modifié.") } catch (e) { toast(e.message) }
};
ACTIONS.setfee = () => { const v = +val("fee"); if (!(v > 0)) { toast("Saisissez un montant supérieur à zéro."); return } S.fee = v; FEE = v; const d = document.getElementById("due"); if (d && d.value) S.due = d.value; toast("Frais et date limite enregistrés.") };
/* Biométrie : l'empreinte ou le visage déverrouille un jeton propre à l'appareil (WebAuthn, HTTPS ou localhost requis) */
const b64 = a => btoa(String.fromCharCode(...new Uint8Array(a)));
ACTIONS.enroll = async () => {
   try {
      if (!window.PublicKeyCredential) throw new Error("La biométrie n’est pas disponible sur cet appareil.");
      const c = await navigator.credentials.create({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: "School Management" }, user: { id: new TextEncoder().encode(S.user.mat), name: S.user.mat, displayName: S.user.nom }, pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }], authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" }, timeout: 60000 } });
      const r = await api("/api/device", "POST"); localStorage.setItem("sm.dev", JSON.stringify({ school: S.school.id, id: b64(c.rawId), tok: r.deviceToken })); toast("Biométrie activée sur cet appareil.")
   } catch (e) { toast(e.message || "Activation annulée.") }
};
ACTIONS.bio = async () => {
   const d = JSON.parse(localStorage.getItem("sm.dev") || "null"); if (!d) { toast("Connectez-vous avec votre mot de passe, puis activez la biométrie dans Mon compte."); return }
   try {
      await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: "public-key", id: Uint8Array.from(atob(d.id), c => c.charCodeAt(0)) }], userVerification: "required", timeout: 60000 } });
      startSession(await api("/api/login-device", "POST", { school: d.school, deviceToken: d.tok }))
   } catch (e) { toast(e.message || "Authentification annulée.") }
};
