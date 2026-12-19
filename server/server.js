"use strict";
/* SERVEUR : API JSON + fichiers statiques. Stockage : data/db.json (écriture atomique).
   Sécurité : mots de passe hachés (scrypt), sessions signées (HMAC), limitation des essais,
   données séparées par école, élèves et parents limités à leurs propres données. */
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto"), QRCode = require("qrcode");
const PORT = +process.env.PORT || 3000, PROD = process.env.NODE_ENV === "production";
const ROOT = path.join(__dirname, "..", "public"), DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data"), DBF = path.join(DIR, "db.json");
fs.mkdirSync(DIR, { recursive: true });
const rnd = (n = 10) => crypto.randomBytes(n + 4).toString("base64url").replace(/[-_]/g, "x").slice(0, n);
const hp = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString("hex");
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mkUser = (school, mat, name, role, pw) => { const salt = rnd(12); return { id: rnd(10), school, mat, name, role, salt, hash: hp(pw, salt), must: true, dev: [] } };
const EMPTY = () => ({ students: [], pays: [], trim: [{ n: "Trimestre 1", d: "01 oct. – 20 déc.", s: "Ouvert" }, { n: "Trimestre 2", d: "08 janv. – 28 mars", s: "À venir" }, { n: "Trimestre 3", d: "14 avr. – 20 juin", s: "À venir" }], staff: [], grades: {}, classes: [{ nom: "6ème A", niv: "Collège", an: "2026 - 2027", tit: "—" }], locked: {}, fee: 150000, due: "2026-12-31", log: [], creds: [] });
let db;
const persist = () => { const t = DBF + ".tmp"; fs.writeFileSync(t, JSON.stringify(db)); fs.renameSync(t, DBF) };
function init() {
   if (fs.existsSync(DBF)) { db = JSON.parse(fs.readFileSync(DBF, "utf8")); return }
   const S = [["École Les Hirondelles Rohero", "Rohero, Bujumbura", "BIF", "Primaire"], ["Lycée Municipal de Ngagara", "Ngagara, Bujumbura", "BIF", "Lycée"], ["École Sainte Famille Kamenge", "Kamenge, Bujumbura", "BIF", "Collège"], ["École La Colombe Kinindo", "Kinindo, Bujumbura", "BIF", "Primaire"]];
   db = { secret: crypto.randomBytes(32).toString("hex"), schools: [], users: [], data: {}, resets: [] };
   let txt = "COMPTES INITIAUX (provisoires : à changer à la première connexion)\n";
   const sp = rnd(12); db.users.push(mkUser("*", "SUP-001", "Super Admin", "super", sp)); txt += `Super admin : SUP-001 / ${sp}\n`;
   S.forEach((s, i) => {
      const id = "ecole" + (i + 1); db.schools.push({ id, n: s[0], l: s[1], cur: s[2], type: s[3], st: "Actif", eleves: 0, demo: i === 0 });
      if (i) db.data[id] = EMPTY(); const p = rnd(12); db.users.push(mkUser(id, "ADM-001", "Admin", "admin", p)); txt += `${s[0]} : ADM-001 / ${p}\n`
   });
   fs.writeFileSync(path.join(DIR, "INITIAL_ACCOUNTS.txt"), txt); persist(); console.log("\n" + txt);
}
init();
/* sessions */
const sign = o => { const b = Buffer.from(JSON.stringify(o)).toString("base64url"); return b + "." + crypto.createHmac("sha256", db.secret).update(b).digest("base64url") };
function who(req) {
   const t = (req.headers.authorization || "").replace(/^Bearer /, ""); const [b, s] = t.split("."); if (!b || !s) return; const e = crypto.createHmac("sha256", db.secret).update(b).digest("base64url");
   if (e.length !== s.length || !crypto.timingSafeEqual(Buffer.from(e), Buffer.from(s))) return; let o; try { o = JSON.parse(Buffer.from(b, "base64url")) } catch (x) { return }
   return o.exp > Date.now() ? db.users.find(u => u.id === o.uid) : undefined
}
const fails = new Map();
const blocked = k => { const f = (fails.get(k) || []).filter(t => t > Date.now() - 6e5); fails.set(k, f); return f.length >= 5 };
const fail = k => fails.set(k, [...(fails.get(k) || []), Date.now()]);
/* données */
const COEF = { Mathématiques: 4, Français: 3, Sciences: 2 }, avg = s => { let t = 0, c = 0; for (const k in COEF) { t += (s.notes && s.notes[k] || 0) * COEF[k]; c += COEF[k] } return t / c };
function viewFor(u) {
   if (u.role === "super") return null; const sc = db.schools.find(s => s.id === u.school), d = db.data[u.school]; if (!d) return sc && sc.demo ? null : EMPTY();
   if (u.role === "eleve" || u.role === "parent") {
      const m = u.role === "parent" ? u.mat.replace(/^PAR/, "ELV") : u.mat, own = d.students.find(s => s.mat === m);
      const rk = [...d.students].sort((a, b) => avg(b) - avg(a)).findIndex(s => s.mat === m) + 1;
      return { students: own ? [{ ...own, _rank: rk, _n: d.students.length }] : [], pays: own ? d.pays.filter(p => p.eid === own.id) : [], trim: d.trim, classes: d.classes, staff: [], grades: {}, locked: d.locked, fee: d.fee }
   }
   const { creds, ...rest } = d; return u.role === "admin" ? { ...rest, creds } : rest
}
function session(u) { return { token: sign({ uid: u.id, exp: Date.now() + 12 * 36e5 }), user: { nom: u.name, role: u.role, mat: u.mat, must: u.must, school: u.school }, data: viewFor(u) } }
function sync(sid, d) {
   const cr = d.creds = d.creds || []; const add = (mat, name, role) => { if (db.users.some(u => u.school === sid && u.mat === mat)) return; const pw = rnd(10); db.users.push(mkUser(sid, mat, name, role, pw)); cr.push({ mat, name, pw }) };
   d.students.forEach(s => { add(s.mat, s.pre, "eleve"); add(s.mat.replace(/^ELV/, "PAR"), "parent de " + s.pre, "parent") });
   d.staff.forEach(p => { const r = { ENS: "ens", SEC: "sec", CMP: "cmp" }[String(p[2]).slice(0, 3)]; if (r) add(p[2], p[0], r) });
   const sc = db.schools.find(s => s.id === sid); if (sc && d.students.length) sc.eleves = d.students.length
}
const ALLOW = { admin: ["students", "pays", "trim", "staff", "grades", "classes", "locked", "fee", "due", "log"], sec: ["students", "classes", "log"], cmp: ["pays", "log"], ens: ["students", "grades", "locked", "log"] };
const okPw = (p, m) => typeof p === "string" && p.length >= 8 && p.length <= 100 && p.toUpperCase() !== m;
/* HTTP */
const send = (res, c, o, h = {}) => { res.writeHead(c, { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...h }); res.end(JSON.stringify(o)) };
const body = req => new Promise((ok, ko) => { let b = ""; req.on("data", c => { b += c; if (b.length > 2e6) { ko(new Error("Requête trop volumineuse.")); req.destroy() } }); req.on("end", () => { try { ok(b ? JSON.parse(b) : {}) } catch (e) { ko(new Error("JSON invalide.")) } }) });
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon" };
async function api(req, res, p, q) {
   const m = req.method, b = ["POST", "PUT", "PATCH"].includes(m) ? await body(req) : {}, ip = req.socket.remoteAddress;
   if (m === "GET" && p === "/api/schools") return send(res, 200, db.schools.map(({ id, n, l, cur, type, st, eleves }) => ({ id, n, l, cur, type, st, eleves })));
   if (m === "POST" && p === "/api/login") {
      const mat = String(b.mat || "").trim().toUpperCase(), k = mat + "|" + ip; if (blocked(k)) return send(res, 429, { error: "Trop d’essais. Réessayez dans 10 minutes." });
      const u = db.users.find(x => x.mat === mat && (x.school === b.school || x.role === "super"));
      if (!u || hp(String(b.password || ""), u.salt) !== u.hash) { fail(k); return send(res, 401, { error: "Matricule ou mot de passe incorrect." }) }
      const el = ["eleve", "parent"].includes(u.role); if (b.tab === "el" && !el) return send(res, 400, { error: "Ce matricule est celui d’un membre du personnel. Utilisez l’onglet Personnel." });
      if (b.tab === "pers" && el) return send(res, 400, { error: "Ce matricule est celui d’un élève ou d’un parent. Utilisez l’onglet Élève / Parent." });
      fails.delete(k); return send(res, 200, session(u))
   }
   if (m === "POST" && p === "/api/login-device") { const h = sha(String(b.deviceToken || "")), u = db.users.find(x => x.school === b.school && x.dev.includes(h)); if (!u) return send(res, 401, { error: "Appareil non reconnu. Connectez-vous avec votre mot de passe." }); return send(res, 200, session(u)) }
   if (m === "POST" && p === "/api/forgot") {
      const mat = String(b.mat || "").trim().toUpperCase(), u = db.users.find(x => x.mat === mat && x.school === b.school), out = { message: "Si ce matricule existe, un code à 6 chiffres a été envoyé." };
      if (u && !blocked("f" + mat)) {
         fail("f" + mat); const code = String(crypto.randomInt(0, 1e6)).padStart(6, "0"); db.resets = db.resets.filter(r => r.uid !== u.id); db.resets.push({ uid: u.id, h: sha(code + u.id), exp: Date.now() + 9e5, tries: 0 }); persist();
         fs.appendFileSync(path.join(DIR, "outbox.log"), `${new Date().toISOString()} code ${u.mat} (${u.school}) : ${code}\n`); if (!PROD) out.code = code
      }
      return send(res, 200, out)
   }
   if (m === "POST" && p === "/api/reset") {
      const mat = String(b.mat || "").trim().toUpperCase(), u = db.users.find(x => x.mat === mat && x.school === b.school), r = u && db.resets.find(x => x.uid === u.id);
      if (!r || r.exp < Date.now() || r.tries >= 5 || sha(String(b.code || "") + u.id) !== r.h) { if (r) r.tries++; persist(); return send(res, 400, { error: "Code invalide ou expiré." }) }
      if (!okPw(b.password, u.mat)) return send(res, 400, { error: "Le mot de passe doit contenir au moins 8 caractères." });
      u.salt = rnd(12); u.hash = hp(b.password, u.salt); u.must = false; u.dev = []; db.resets = db.resets.filter(x => x !== r); persist(); return send(res, 200, { ok: true })
   }
   if (m === "GET" && p === "/api/qr") {
      const t = String(q.get("text") || "").slice(0, 300); if (!t) return send(res, 400, { error: "Texte manquant." });
      const svg = await QRCode.toString(t, { type: "svg", margin: 1, width: 160 }); res.writeHead(200, { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" }); return res.end(svg)
   }
   const u = who(req); if (!u) return send(res, 401, { error: "Session expirée. Reconnectez-vous." });
   if (m === "GET" && p === "/api/me") return send(res, 200, session(u));
   if (m === "POST" && p === "/api/password") {
      if (hp(String(b.old || ""), u.salt) !== u.hash) return send(res, 400, { error: "Mot de passe actuel incorrect." });
      if (!okPw(b.password, u.mat)) return send(res, 400, { error: "Le nouveau mot de passe doit contenir au moins 8 caractères." });
      u.salt = rnd(12); u.hash = hp(b.password, u.salt); u.must = false; const d = db.data[u.school]; if (d && d.creds) d.creds = d.creds.filter(c => c.mat !== u.mat); persist(); return send(res, 200, { ok: true })
   }
   if (m === "POST" && p === "/api/device") { const t = rnd(40); u.dev = [...u.dev.slice(-4), sha(t)]; persist(); return send(res, 200, { deviceToken: t }) }
   if (m === "GET" && p === "/api/data") return send(res, 200, { data: viewFor(u) });
   if (m === "PUT" && p === "/api/data") {
      const keys = ALLOW[u.role]; if (!keys || u.must) return send(res, 403, { error: "Modification non autorisée pour votre rôle." });
      const d = db.data[u.school] = db.data[u.school] || EMPTY();
      for (const k of keys) { if (b[k] === undefined) continue; const v = b[k], bad = k === "fee" ? !(typeof v === "number" && v >= 0) : k === "due" ? !(typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)) : ["grades", "locked"].includes(k) ? (typeof v !== "object" || Array.isArray(v) || !v) : !Array.isArray(v); if (bad) return send(res, 400, { error: "Données invalides : " + k }); d[k] = v }
      sync(u.school, d); persist(); return send(res, 200, { ok: true, creds: u.role === "admin" ? d.creds : undefined })
   }
   if (u.role === "super" && m === "POST" && p === "/api/schools") {
      const n = String(b.n || "").trim(), l = String(b.l || "").trim(); if (!n || !l || b.cur !== "BIF") return send(res, 400, { error: "Renseignez le nom et la localisation (devise : BIF)." });
      const id = "ecole" + rnd(6).toLowerCase(), pw = rnd(12); db.schools.push({ id, n, l, cur: b.cur, type: String(b.type || "Primaire"), st: "Actif", eleves: 0 }); db.data[id] = EMPTY(); db.users.push(mkUser(id, "ADM-001", "Admin", "admin", pw)); persist(); return send(res, 200, { id, mat: "ADM-001", password: pw })
   }
   if (u.role === "super" && m === "PATCH" && p.startsWith("/api/schools/")) { const s = db.schools.find(x => x.id === p.split("/").pop()); if (!s) return send(res, 404, { error: "École introuvable." }); if (["Actif", "En pause"].includes(b.st)) s.st = b.st; persist(); return send(res, 200, { ok: true }) }
   return send(res, 404, { error: "Route inconnue." })
}
function verify(res, p) {
   const [, , sid, no] = p.split("/"), d = db.data[sid], sc = db.schools.find(s => s.id === sid), r = d && d.pays.find(x => x.no === no);
   const page = r ? `<h1 style="color:#12a36b">✓ Reçu authentique</h1><p><b>${esc(sc.n)}</b><br>${esc(sc.l)}</p><p>N° ${esc(r.no)}<br>Élève : ${esc(r.nom)}<br>Montant : ${esc(r.montant)} ${esc(sc.cur)}<br>Mode : ${esc(r.mode)}<br>Date : ${esc(r.date)}</p>` : `<h1 style="color:#d6334b">✗ Reçu introuvable</h1><p>Ce numéro ne correspond à aucun paiement enregistré.</p>`;
   res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "X-Content-Type-Options": "nosniff" }); res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vérification du reçu</title><body style="font-family:system-ui;max-width:420px;margin:30px auto;padding:0 16px">${page}`)
}
http.createServer(async (req, res) => {
   try {
      const url = new URL(req.url, "http://x"), p = decodeURIComponent(url.pathname);
      if (p.startsWith("/api/")) return await api(req, res, p, url.searchParams);
      if (p.startsWith("/verify/")) return verify(res, p);
      const f = path.join(ROOT, p === "/" ? "index.html" : p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("Introuvable") }
      res.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-cache" }); fs.createReadStream(f).pipe(res);
   } catch (e) { send(res, e.message && e.message.includes("volumineuse") ? 413 : 400, { error: e.message || "Erreur." }) }
}).listen(PORT, () => console.log("Serveur : http://localhost:" + PORT));
