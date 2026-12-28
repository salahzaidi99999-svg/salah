// shosho dz: shop server (Cloudflare Worker + D1). Orders, owner login, DHD (EcoTrack) shipping.
import seed from "./seed.json";
import allCommunes from "./communes.json";
import wil from "./wilayas.json";
import { files, css, bodyHtml, V } from "./files.gen.js";
var FONT = "https://fonts.googleapis.com/css2?family=Alexandria:wght@400;600;800&family=Lalezar&display=swap";
var HOSTS = ["https://platform.dhd-dz.com", "https://dhd.ecotrack.dz"];
var ST = ["جديد", "ما ردّش", "مؤكد", "مع شركة التوصيل", "تم التسليم", "مرتجع", "ملغي"];
var WIL = wil;
var enc = new TextEncoder();
var hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
var sha = async (s) => hex(await crypto.subtle.digest("SHA-256", typeof s === "string" ? enc.encode(s) : s));
var rnd = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
var esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
var str = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);
var J = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", ...h } });
var Bad = class extends Error {
  constructor(msg, status = 400, code = "bad") {
    super(msg);
    this.status = status;
    this.code = code;
  }
};
var get = async (env, k) => {
  const r = await env.DB.prepare("SELECT v,n FROM kv WHERE k=?").bind(k).first();
  return r && { v: JSON.parse(r.v), n: r.n };
};
var put = (env, k, v) => env.DB.prepare("INSERT INTO kv(k,v,n,ts) VALUES(?1,?2,1,?3) ON CONFLICT(k) DO UPDATE SET v=?2,n=n+1,ts=?3").bind(k, JSON.stringify(v), Date.now()).run();
var site = async (env) => {
  const r = await get(env, "site");
  return r ? { data: r.v, rev: r.n } : { data: seed, rev: 0 };
};
async function under(env, k, max, sec) {
  const t = Date.now(), r = await env.DB.prepare("INSERT INTO hits(k,n,exp) VALUES(?1,1,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN exp<?3 THEN 1 ELSE n+1 END, exp=CASE WHEN exp<?3 THEN ?2 ELSE exp END RETURNING n").bind(k, t + sec * 1e3, t).first();
  return r.n <= max;
}
// Algeria day (UTC+1, no summer time), daily counters, and a soft per-hour limit kept in memory
var day = (t = Date.now()) => new Date(t + 36e5).toISOString().slice(0, 10);
var bump = (env, k) => env.DB.prepare("INSERT INTO stats(d,k,n) VALUES(?,?,1) ON CONFLICT(d,k) DO UPDATE SET n=n+1").bind(day(), k).run();
var calmN = new Map();
var calm = (k, max) => {
  const h = Math.floor(Date.now() / 36e5) + k, n = (calmN.get(h) || 0) + 1;
  if (calmN.size > 5e3) calmN.clear();
  calmN.set(h, n);
  return n <= max;
};
var ip = (q) => q.headers.get("cf-connecting-ip") || "local";
var digits = (s) => String(s ?? "").replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).replace(/\D/g, "").replace(/^00/, "");
var phoneOf = (s) => {
  let t = digits(s);
  if (t.startsWith("213")) t = t.slice(3);
  if (t.length === 9) t = "0" + t;
  return /^0[567]\d{8}$/.test(t) ? t : "";
};
var feeOf = (d, w, ship2) => {
  const f = d.fees?.[w];
  if (d.fees) return f ? f[ship2 === "desk" ? 1 : 0] ?? null : null;
  return (ship2 === "desk" ? d.store.feeDesk : d.store.feeHome) ?? null;
};
var norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9ء-ي]+/g, "");
var Eco = class extends Error {
  constructor(m, sure, code = "dhd") {
    super(m);
    this.sure = sure;
    this.code = code;
  }
};
async function eco(cfg, method, path, q = {}, ms = 15e3) {
  const u = new URL(cfg.host + "/api/v1" + path);
  for (const [k, v] of Object.entries(q)) if (v !== "" && v != null) u.searchParams.set(k, v);
  let r, b;
  try {
    r = await fetch(u, { method, headers: { Authorization: "Bearer " + cfg.key, Accept: "application/json" }, redirect: "manual", signal: AbortSignal.timeout(ms) });
  } catch {
    throw new Eco("DHD ما جاوبتش. أعد المحاولة بعد دقيقة.", false);
  }
  if (r.status === 401 || r.status === 403) throw new Eco("DHD رفضت المفتاح. تأكد منه في الإعدادات.", true);
  if (r.status === 429) throw new Eco("DHD تقول: بالشوية. استنى دقيقة وكمّل.", true, "slow");
  if (/pdf|octet/.test(r.headers.get("content-type") || "")) return r;
  try {
    b = JSON.parse(await r.text());
  } catch {
    throw new Eco("جواب غير مفهوم من DHD (" + r.status + ").", r.status >= 300 && r.status < 500);
  }
  if (r.status === 422 || b?.success === false || b?.status === "error" || b?.delete === "fail") {
    const known = { 10001: "هذا الطرد تأكد عند DHD وما بقاش يتبدّل.", 10002: "DHD ما توصّلش لهذه الولاية.", 10003: "ما يمكنش طلب الإرجاع لهذا الطرد." }[b.error];
    const l = b.errors ? Object.values(b.errors).flat().filter((x) => typeof x === "string") : [];
    throw new Eco(known || "DHD رفضت: " + str(l.join("، ") || b.message || b.error || "بلا سبب", 300), true);
  }
  if (r.status >= 300) throw new Eco("مشكل عند DHD (" + r.status + "). أعد المحاولة بعد شوية.", r.status < 500);
  return b;
}
var rows = (b) => {
  const x = b && b.data !== void 0 ? b.data : b;
  return (Array.isArray(x) ? x : x && typeof x === "object" ? Object.values(x) : []).filter((r) => r && typeof r === "object");
};
var dhd = async (env) => {
  const r = await get(env, "dhd");
  return r ? r.v.key ? r.v : null : env.DHD_KEY ? { host: env.DHD_HOSTS?.split(",").at(-1) || HOSTS[0], key: env.DHD_KEY } : null;
};
var need = async (env) => {
  const c = await dhd(env);
  if (!c) throw new Bad("اربط DHD أولاً من \xABالإعدادات\xBB.", 409, "nodhd");
  return c;
};
async function communes(env, w, strict) {
  const cfg = await dhd(env), fixed = () => allCommunes[w] || [];
  if (!cfg) return fixed();
  const c = await get(env, "com:" + w);
  if (c && Date.now() - c.v.t < 6048e5) return c.v.l;
  try {
    const l = rows(await eco(cfg, "GET", "/get/communes", { wilaya_id: w }, strict ? 15e3 : 5e3)).filter((x) => x.nom && (x.wilaya_id == null || +x.wilaya_id === +w)).map((x) => [str(x.nom, 80), +x.has_stop_desk === 1 ? 1 : 0, str(x.code_postal, 12)]).sort((a, b) => a[0].localeCompare(b[0]));
    if (l.length) {
      await put(env, "com:" + w, { t: Date.now(), l });
      return l;
    }
  } catch (e) {
    if (strict && !c) throw e;
  }
  return c ? c.v.l : fixed();
}
var KEYS = { delivered: "livred encaissed payed livre_non_encaisse encaisse_non_paye paiements_prets paye_et_archive", returned: "return_asked return_in_transit return_received retour_chez_livreur retour_transit_entrepot retour_en_traitement retour_recu retour_archive", cancelled: "annule", moving: "picked accepted_by_carrier dispatched_to_driver attempt_delivery vers_hub en_hub vers_wilaya en_preparation en_livraison suspendu", created: "order_information_received_by_carrier en_preparation_stock en_ramassage" };
var KIND = Object.fromEntries(Object.entries(KEYS).flatMap(([k, v]) => v.split(" ").map((x) => [x, k])));
var SAY = { delivered: "تسلّم للزبون", returned: "راجع", cancelled: "ملغي", created: "سجّلتو DHD", moving: "في الطريق", dispatched_to_driver: "خرج مع الموزّع", attempt_delivery: "حاولو يسلّموه" };
async function trackOne(env, cfg, r) {
  const b = await eco(cfg, "GET", "/get/tracking/info", { tracking: r.trk });
  let x = b && b.data !== void 0 && b.activity === void 0 ? b.data : b;
  if (Array.isArray(x)) x = x.find((y) => y?.tracking === r.trk);
  else if (x && !x.activity && x[r.trk]) x = x[r.trk];
  if (x?.tracking && x.tracking !== r.trk) x = null;
  const a = rows({ data: x?.activity || [] }).map((v, i) => ({ k: String(v.status || "").toLowerCase().trim(), t: `${v.date || ""} ${v.time || ""}`, why: str(v.reason, 120), i })).filter((v) => KIND[v.k]).sort((p, q) => p.t < q.t ? -1 : p.t > q.t ? 1 : p.i - q.i), last = a.at(-1);
  const kind = last && KIND[last.k], st = { delivered: "تم التسليم", returned: "مرتجع", cancelled: "ملغي" }[kind], msg = last ? (SAY[last.k] || SAY[kind]) + (last.why ? " (" + last.why + ")" : "") : "مازال ما تحرّكش عند DHD";
  const o = JSON.parse(r.doc), n = st && o.st === "مع شركة التوصيل" ? { ...o, st } : o;
  await env.DB.prepare("UPDATE orders SET dmsg=?,chk=?,val=CASE WHEN ? THEN 1 ELSE val END,doc=? WHERE id=? AND doc=?").bind(msg, Date.now(), last ? 1 : 0, JSON.stringify(n), r.id, r.doc).run();
}
async function trackAll(env, n = 20) {
  const cfg = await dhd(env);
  if (!cfg) return 0;
  const { results } = await env.DB.prepare("SELECT * FROM orders WHERE trk IS NOT NULL AND json_extract(doc,'$.st')='مع شركة التوصيل' ORDER BY chk LIMIT ?").bind(n).all();
  let ok = 0;
  for (const r of results) try {
    await trackOne(env, cfg, r);
    ok++;
  } catch (e) {
    if (!e.sure || e.code === "slow") break;
    await env.DB.prepare("UPDATE orders SET chk=? WHERE id=?").bind(Date.now(), r.id).run();
  }
  return ok;
}
async function ship(env, id, force) {
  const cfg = await need(env), r = await env.DB.prepare("SELECT * FROM orders WHERE id=?").bind(id).first();
  if (!r) throw new Bad("الطلب ما كاينش.", 404);
  if (r.trk) throw new Bad("هذا الطلب مبعوث لـ DHD من قبل: " + r.trk, 409, "sent");
  const o = JSON.parse(r.doc), tel = phoneOf(o.phone), w = +o.w || WIL.indexOf(o.wil) + 1;
  if (!tel) throw new Bad("رقم الهاتف غالط. عدّل الطلب.");
  if (!(w > 0)) throw new Bad("الولاية غير معروفة. عدّل الطلب.");
  if (!o.items?.length || o.items.some((l) => l.price == null) || !(o.total > 0)) throw new Bad("المجموع ناقص. زيد سعر السلعة في الطلب.");
  const L = await communes(env, w, true).catch((e) => {
    throw new Bad(e.message, 502, e.code);
  }), c = L.find((x) => x[0] === o.com) || L.find((x) => norm(x[0]) === norm(o.com));
  if (!c) throw new Bad(`البلدية \xAB${o.com}\xBB ما لقيناهاش عند DHD في ولاية ${o.wil}. عدّل الطلب واخترها من القائمة.`);
  const desk = o.ship === "desk";
  if (desk && !c[1]) throw new Bad(`ما كاش مكتب DHD في ${c[0]}. بدّل البلدية ولا خلّيه للمنزل.`);
  const t = Date.now(), claim = await env.DB.prepare("UPDATE orders SET dst='sending',dts=?1,dmsg=NULL WHERE id=?2 AND trk IS NULL AND (dst IS NULL OR ?3=1 AND (dst='check' OR dst='sending' AND dts<?1-120000))").bind(t, id, force ? 1 : 0).run();
  if (!claim.meta.changes) throw new Bad(r.dst ? "ما نعرفوش إذا وصل هذا الطلب لـ DHD. شوف في حساب DHD قبل ما تعاود." : "راهو يتبعث الآن.", 409, "check");
  let b;
  try {
    b = await eco(cfg, "POST", "/create/order", { reference: o.ref, nom_client: str(o.name, 250), telephone: tel, adresse: str(o.addr, 250) || c[0], code_wilaya: w, commune: c[0], montant: Math.round(o.total), produit: str(o.items.map((l) => [l.name, l.size === "مقاس واحد" ? "" : l.size, l.color].filter(Boolean).join(" ") + " x" + l.n).join(", "), 250), remarque: str(o.note, 250), type: 1, stop_desk: desk ? 1 : 0, code_postal: desk ? c[2] : "" });
  } catch (e) {
    await env.DB.prepare("UPDATE orders SET dst=?,dmsg=? WHERE id=?").bind(e.sure ? null : "check", e.message, id).run();
    throw new Bad(e.sure ? e.message : "الاتصال مع DHD تقطع. شوف في حساب DHD إذا وصل الطلب قبل ما تعاود.", 502, e.sure ? e.code : "check");
  }
  const pick = (n) => n && typeof n === "object" ? n.tracking || n.tracking_number || n.tracking_id || n.numero_tracking : "", trk = str(pick(b) || pick(b?.data) || pick(b?.data?.order) || pick(b?.order), 60);
  if (!trk) {
    await env.DB.prepare("UPDATE orders SET dst='check' WHERE id=?").bind(id).run();
    throw new Bad("DHD ما رجّعتش رقم التتبع. شوف في حساب DHD.", 502, "check");
  }
  await env.DB.prepare("UPDATE orders SET dst='sent',trk=?,dmsg='تسجّل عند DHD',doc=json_set(doc,'$.st','مع شركة التوصيل') WHERE id=?").bind(trk, id).run();
  return trk;
}
var pw = async (env, salt, pass) => {
  const k = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]), d = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 1e4 }, k, 256), m = await crypto.subtle.importKey("raw", enc.encode(env.PEPPER), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", m, d));
};
var same = (a, b) => {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return !x;
};
var mailOk = async (env, m, c) => {
  const w = (c?.v.mail || env.OWNER_EMAIL || "").trim().toLowerCase();
  return !w || same(await sha(String(m || "").trim().toLowerCase().slice(0, 200)), await sha(w));
};
var cookie = (q) => (q.headers.get("cookie") || "").match(/(?:^|;\s*)s=([0-9a-f]{64})/)?.[1];
var owner = async (q, env) => {
  const c = cookie(q);
  return !!c && !!await env.DB.prepare("SELECT 1 FROM sess WHERE h=? AND exp>?").bind(await sha(c), Date.now()).first();
};
async function session(env, u) {
  const s = rnd(32), exp = Date.now() + 7776e6;
  await env.DB.prepare("INSERT INTO sess(h,exp) VALUES(?,?)").bind(await sha(s), exp).run();
  return { "set-cookie": `s=${s}; Path=/; HttpOnly; SameSite=Strict; Max-Age=7776000${u.protocol === "https:" ? "; Secure" : ""}` };
}
var email = (v) => {
  const m = String(v ?? "").trim().toLowerCase();
  if (m.length > 200 || !/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(m)) throw new Bad("اكتب البريد كامل، كيما name@gmail.com", 400, "mail");
  return m;
};
async function setPass(env, pass, mail) {
  if (typeof pass !== "string" || pass.length < 8 || pass.length > 200) throw new Bad("كلمة السر لازم 8 حروف ولا أكثر.");
  const salt = rnd(16);
  await put(env, "pass", { salt, h: await pw(env, salt, pass), ...mail && { mail } });
  await env.DB.prepare("DELETE FROM sess").run();
}
/* ---------- events: every one is logged, then sent to each pixel that has a Conversions API token ---------- */
var EVN = ["PageView", "ViewContent", "Search", "AddToCart", "AddToWishlist", "InitiateCheckout", "Contact"];
var pixels = (s) => (s.pixels || (s.pixel ? [{ id: s.pixel }] : [])).filter((p) => p.on !== false);
var ck = (q, n) => (q.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + n + "=(fb\\.[\\w.-]{6,600})(?:;|$)"))?.[1];
var day0 = () => Math.floor((Date.now() + 36e5) / 864e5) * 1e5;
async function graph(env, pid, token, data, code) {
  let r, b;
  try {
    r = await fetch(`${env.GRAPH || "https://graph.facebook.com"}/v27.0/${pid}/events`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data, access_token: token, ...code && { test_event_code: code } }), signal: AbortSignal.timeout(9e3) });
    b = await r.json();
  } catch {
    throw new Bad("ميتا ما جاوبتش. أعد المحاولة بعد لحظة.", 502, "meta0");
  }
  if (r.status >= 500) throw new Bad("ميتا فيها عطل دركا. أعد المحاولة بعد لحظة.", 502, "meta0");
  if (r.ok && b.events_received > 0) return b.events_received;
  const e = b?.error || {};
  throw new Bad(e.code === 190 ? "رمز الوصول غالط ولا خلاصت مدتو. دير واحد جديد من مدير الأحداث." : e.code === 100 && e.error_subcode === 33 || e.code === 803 ? "هذا الرمز ماشي تاع هذا البيكسل." : "جواب ميتا: " + str(e.error_user_msg || e.message || "رقم " + r.status, 200), 502, "meta");
}
var event = (q, u, e) => {
  const L = e.items || [], ad = ip(q), fbp = ck(q, "_fbp"), fbc = ck(q, "_fbc");
  return { event_name: e.ev, event_time: Math.floor(Date.now() / 1e3), event_id: e.eid, action_source: "website", event_source_url: u.origin + (L.length === 1 ? "/p/" + L[0].id : "/"), user_data: { ...ad !== "local" && { client_ip_address: ad }, client_user_agent: str(q.headers.get("user-agent"), 500), ...fbp && { fbp }, ...fbc && { fbc } }, ...e.s && { custom_data: { search_string: e.s } }, ...L.length && { custom_data: { currency: "DZD", value: L.reduce((a, l) => a + (l.price || 0) * l.n, 0) - (e.off || 0), content_type: "product", content_ids: L.map((l) => l.id), contents: L.map((l) => ({ id: l.id, quantity: l.n, item_price: l.price || 0 })), ...e.ev === "Purchase" && { order_id: e.eid } } } };
};
async function fire(env, q, u, store, e) {
  const one = event(q, u, e), d = day0(), row = await env.DB.prepare("INSERT INTO evlog(id,ts,ev,eid,pid,val,own) SELECT x.i,?1,?2,?3,?4,?5,?6 FROM (SELECT MAX(COALESCE((SELECT MAX(id) FROM evlog),0)+1,?7) i) x WHERE x.i<?7+20000 RETURNING id").bind(Date.now(), e.ev, e.eid, e.items?.length === 1 ? e.items[0].id : null, one.custom_data?.value ?? null, e.own ? 1 : 0, d).first().catch(() => null);
  const cf = (await get(env, "capi"))?.v || {}, L = pixels(store).filter((p) => cf[p.id]), res = {};
  if (!L.length) return;
  const tc = e.own || e.t ? (await get(env, "tcode"))?.v : null, tm = tc && tc.exp > Date.now() && (e.t || await owner(q, env)) ? tc : null;
  await Promise.all(L.map(async (p) => {
    const c = cf[p.id], x = c.ph && e.phone ? { ...one, user_data: { ...one.user_data, ph: [await sha("213" + e.phone.replace(/^(213|0)/, ""))], country: [await sha("dz")] } } : one;
    const go = () => graph(env, p.id, c.t, [x], tm?.id === p.id ? tm.c : "");
    try {
      // no answer from Meta: once more. Same event_id, so it can never count twice
      await go().catch(async (b) => {
        if (b.code !== "meta0") throw b;
        await new Promise((r) => setTimeout(r, 1500));
        return go();
      });
      res[p.id] = 1;
    } catch (b) {
      res[p.id] = b.message;
    }
  }));
  if (row) await env.DB.prepare("UPDATE evlog SET res=? WHERE id=?").bind(JSON.stringify(res), row.id).run();
}
// same rules as calc() in app.js: the better of the quantity offer and the code, never both
function calc(s, L, fee, code) {
  if (!L.length || L.some((l) => l.price == null)) return { sub: null, off: 0, fee, total: null, why: "" };
  const sub = L.reduce((a, l) => a + l.price * l.n, 0), n = L.reduce((a, l) => a + l.n, 0), q = (s.qty || []).filter((t) => n >= t.n).sort((a, b) => b.p - a.p)[0], ok = !!code && sub >= (code.min || 0);
  let off = q ? Math.round(sub * q.p / 100) : 0, why = off ? "عرض العدد" : "";
  if (ok && code.t !== "s") {
    const c = code.t === "p" ? Math.round(sub * code.v / 100) : code.v < sub ? code.v : 0;
    if (c > off) {
      off = c;
      why = "كود " + code.c;
    }
  }
  if (s.free > 0 && sub - off >= s.free || ok && code.t === "s") fee = 0;
  return { sub, off, fee, why, total: sub - off + (fee || 0) };
}
async function codeOf(env, d, v) {
  const c = (d.adm?.codes || []).find((c2) => c2.c === str(v, 20).toUpperCase() && c2.on !== false);
  if (!c) throw new Bad("هذا الكود ما كاينش. شوفي الحروف مليح.", 404, "code");
  if (c.end && c.end < day()) throw new Bad("هذا الكود خلاصت مدتو.", 409, "code");
  if (c.max && (await env.DB.prepare("SELECT COUNT(*) n FROM orders WHERE json_extract(doc,'$.code')=? AND json_extract(doc,'$.st')<>'ملغي'").bind(c.c).first()).n >= c.max) throw new Bad("هذا الكود كمل، ما بقاش يخدم.", 409, "code");
  return { c: c.c, t: c.t, v: c.v, min: c.min || 0 };
}
var IDLE = 6e5;
var SID = /^[a-z0-9]{16,40}$/;
async function draft(q, env) {
  const b = await body(q, 6e3), ok = () => J({ ok: 1 }), phone = phoneOf(b.phone), sid = String(b.sid || ""), now = Date.now();
  if (b.site || !phone || !SID.test(sid) || !calm("d:" + ip(q), 150)) return ok();
  const { data: d } = await site(env), s = d.store, w = +b.w, okw = Number.isInteger(w) && w > 0 && w <= WIL.length, ship2 = b.ship === "desk" ? "desk" : "home";
  if (s.closed || s.noab || d.adm?.block?.includes(phone)) return ok();
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 20).map((l) => {
    const p = d.products.find((p2) => p2.id === l?.id && !p2.hide);
    return p && { id: p.id, name: p.name, size: Object.hasOwn(p.stock, l.size) ? l.size : "", color: p.colors?.includes(l.color) ? l.color : p.colors?.[0] || "", n: Math.max(1, Math.min(20, Math.floor(+l.n) || 1)), price: p.price ?? null };
  }).filter(Boolean);
  if (!items.length) return ok();
  if (await env.DB.prepare("SELECT 1 FROM orders WHERE phone=? AND ts>? LIMIT 1").bind(phone, now - 432e5).first()) return ok();
  const m = items.some((l) => l.price == null) ? {} : calc(s, items, okw ? feeOf(d, w, ship2) : null, null), own = await owner(q, env);
  const o = { name: str(b.name, 80), w: okw ? w : null, wil: okw ? WIL[w - 1] : "", com: str(b.com, 80), addr: ship2 === "desk" ? "" : str(b.addr, 200), ship: ship2, items, fee: m.fee ?? null, ...m.off && { off: m.off }, total: m.total ?? null, ...own && { own: 1 } };
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO drafts(phone,sid,ts,upd,doc) SELECT ?1,?2,?3,?3,?4 WHERE (SELECT COUNT(*) FROM drafts)<3000 OR EXISTS(SELECT 1 FROM drafts WHERE phone=?1)
      ON CONFLICT(phone) DO UPDATE SET sid=?2,doc=?4,back=CASE WHEN upd<?3-${IDLE} THEN 1 ELSE back END,ts=CASE WHEN upd<?3-432e5 THEN ?3 ELSE ts END,st=CASE WHEN upd<?3-432e5 THEN '' ELSE st END,upd=?3`).bind(phone, sid, now, JSON.stringify(o)),
    env.DB.prepare("DELETE FROM drafts WHERE sid=? AND phone<>? AND ts>?").bind(sid, phone, now - 36e5)
    // صلّح رقمو: الرقم الغالط يروح
  ]);
  return ok();
}
async function order(q, env, u, ctx) {
  const b = await body(q, 12e3);
  if (b.site) return J({ ok: 1, ref: "DZ-0" });
  const { data: d } = await site(env), name = str(b.name, 80), phone = phoneOf(b.phone), w = +b.w, com = str(b.com, 80), desk = b.ship === "desk", s = d.store, addr = str(b.addr, 200), note = str(b.note, 250), max = Math.min(20, s.comax || 20);
  if (s.closed) throw new Bad(s.cmsg || "المحل مغلوق دركا، ما نستقبلوش طلبات.", 403, "closed");
  if (!/^DZ-[A-Z0-9]{8}$/.test(b.ref || "")) throw new Bad("عاودي حمّلي الصفحة وجرّبي من جديد.");
  if (name.length < 3) throw new Bad("اكتبي الاسم واللقب.");
  if (!phone) throw new Bad("اكتبي رقم هاتف صحيح، مثل 0555000000.");
  if (!(Number.isInteger(w) && w > 0 && w <= WIL.length)) throw new Bad("خيري الولاية.");
  if (!com) throw new Bad("خيري البلدية.");
  if (s.coship && s.coship !== (desk ? "desk" : "home")) throw new Bad(s.coship === "home" ? "التوصيل للمنزل برك." : "التوصيل لمكتب التوصيل برك.");
  if (s.coaddr === "req" && !desk && !addr) throw new Bad("اكتبي العنوان.");
  if (s.conote === "req" && !note) throw new Bad("اكتبي ملاحظة.");
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 20) throw new Bad("السلة فارغة.");
  const items = b.items.map((l) => {
    const p = d.products.find((p2) => p2.id === l?.id && !p2.hide), n = Math.floor(+l?.n);
    if (!p) throw new Bad("سلعة ما بقاتش في الموقع. عاودي حمّلي الصفحة.", 409, "gone");
    if (!Object.hasOwn(p.stock, l.size) || p.stock[l.size] === 0) throw new Bad(`المقاس نفد في \xAB${p.name}\xBB. خيري مقاس آخر.`, 409, "gone");
    if (!(n >= 1 && n <= max)) throw new Bad(n > max ? `أكبر عدد هو ${max}.` : "العدد غالط.");
    return { id: p.id, name: p.name, size: l.size, color: p.colors?.includes(l.color) ? l.color : p.colors?.[0] || "", n, price: p.price ?? null };
  });
  const old = await env.DB.prepare("SELECT phone,doc FROM orders WHERE ref=?").bind(b.ref).first();
  if (old) {
    if (old.phone !== phone) throw new Bad("أعد المحاولة.", 409, "ref");
    const o2 = JSON.parse(old.doc);
    return J({ ok: 1, dup: 1, ref: o2.ref, total: o2.total, fee: o2.fee, off: o2.off, why: o2.why });
  }
  if (d.adm?.block?.includes(phone)) throw new Bad("ما نقدروش ناخذو هذا الطلب من هنا. اتصلي بنا مباشرة.", 403, "no");
  const code = b.code ? await codeOf(env, d, b.code) : null;
  if (!await under(env, "o:" + phone, 6, 86400) || !await under(env, "oi:" + ip(q), 80, 3600)) throw new Bad("وصلتنا طلبات كثيرة من عندك. اتصلي بنا مباشرة.", 429, "many");
  if (d.fees && !d.fees[w]) throw new Bad("ما نوصلوش لهذه الولاية حالياً.");
  if (desk && d.fees?.[w] && d.fees[w][1] == null) throw new Bad("ما كاش مكتب توصيل في هذه الولاية. خيري التوصيل للمنزل.");
  const m = calc(s, items, feeOf(d, w, desk ? "desk" : "home"), code), fee = m.fee, off = m.off, total = m.sub == null ? items.reduce((a, l) => a + (l.price || 0) * l.n, 0) + (fee || 0) : m.total, ts = Date.now(), sid = SID.test(b.sid) ? b.sid : "-";
  // the abandoned-orders table must never cost us an order
  const dr = await env.DB.prepare("SELECT MIN(upd) u,MAX(back) b FROM drafts WHERE phone=? OR sid=?").bind(phone, sid).first().catch(() => null), ab = !!dr?.u && (dr.b === 1 || dr.u < ts - IDLE);
  const o = { ref: b.ref, name, phone, w, wil: WIL[w - 1], com, addr, ship: desk ? "desk" : "home", note, items, fee, ...off && { off, why: m.why }, ...code && (m.why === "كود " + code.c || code.t === "s" && m.sub >= code.min) && { code: code.c }, ...ab && { ab: 1 }, total, st: ST[0], ts };
  await env.DB.prepare("INSERT INTO orders(id,ref,phone,ts,doc) VALUES(?,?,?,?,?)").bind("o" + rnd(8), b.ref, phone, ts, JSON.stringify(o)).run();
  await env.DB.prepare("DELETE FROM drafts WHERE phone=? OR sid=?").bind(phone, sid).run().catch(() => {
  });
  await bump(env, "o").catch(() => {
  });
  ctx.waitUntil((async () => fire(env, q, u, d.store, { ev: "Purchase", eid: b.ref, items, off, phone, t: b.t === 1, own: await owner(q, env) }))().catch((e) => console.error(e?.stack || e)));
  return J({ ok: 1, ref: b.ref, total, fee, off, why: m.why }, 201);
}
async function body(q, max) {
  if (+(q.headers.get("content-length") || 0) > max) throw new Bad("الحجم كبير بزاف.", 413, "too_large");
  const t = await q.text();
  if (t.length > max) throw new Bad("الحجم كبير بزاف.", 413, "too_large");
  try {
    const o = JSON.parse(t);
    if (o && typeof o === "object") return o;
  } catch {
  }
  throw new Bad("طلب غير مفهوم.");
}
var view = (r) => ({ ...JSON.parse(r.doc), id: r.id, dst: r.dst, trk: r.trk, val: r.val, dmsg: r.dmsg });
function clean(o, was = {}) {
  const n = { ...was };
  for (const [k, m] of [["ref", 20], ["name", 80], ["phone", 30], ["wil", 40], ["com", 80], ["addr", 200], ["note", 250]]) if (k in o) n[k] = str(o[k], m);
  if ("ship" in o) n.ship = o.ship === "desk" ? "desk" : "home";
  if ("st" in o) {
    if (!ST.includes(o.st)) throw new Bad("حالة غير معروفة.");
    n.st = o.st;
  }
  if ("ded" in o) n.ded = !!o.ded;
  if (o.ab) n.ab = 1;
  if ("calls" in o) n.calls = Math.max(0, Math.min(99, +o.calls || 0));
  if ("fee" in o) n.fee = o.fee == null ? null : Math.max(0, +o.fee || 0);
  if ("off" in o) {
    const v = Math.max(0, Math.round(+o.off || 0));
    if (v !== (n.off || 0)) {
      n.off = v;
      delete n.why;
    }
  }
  if ("ts" in o && !was.ts) n.ts = +o.ts || Date.now();
  if (Array.isArray(o.items)) n.items = o.items.slice(0, 30).map((l) => ({ id: str(l.id, 40), name: str(l.name, 120), size: str(l.size, 30), color: str(l.color, 40), n: Math.max(1, Math.min(99, Math.round(+l.n || 1))), price: l.price == null ? null : Math.max(0, +l.price || 0) }));
  if ("wil" in o) n.w = WIL.indexOf(n.wil) + 1 || null;
  n.total = (n.items || []).reduce((a, l) => a + (l.price || 0) * l.n, 0) + (n.fee || 0) - (n.off || 0);
  if (n.total < 0) throw new Bad("التخفيض أكبر من المجموع.");
  return n;
}
function shopOk(d) {
  const s = d.store, A = d.adm, no = (m) => {
    throw new Bad(m);
  }, whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  if (s.qty && !(Array.isArray(s.qty) && s.qty.length <= 5 && s.qty.every((q) => whole(q?.n, 2, 20) && q.p >= 1 && q.p <= 90))) no("عرض العدد غالط.");
  if (s.free != null && !(s.free >= 0)) no("مبلغ التوصيل المجاني غالط.");
  if (s.comax != null && !whole(s.comax, 1, 20)) no("أكبر عدد غالط.");
  if (s.gv && !/^[\w-]{20,100}$/.test(s.gv)) no("كود Google غالط.");
  for (const [k, L] of [["coaddr", ["", "req", "off"]], ["conote", ["", "req", "off"]], ["coship", ["", "home", "desk"]], ["noab", ["", "off"]]]) if (s[k] && !L.includes(s[k])) no("إعدادات الطلب غالطة.");
  if (A?.codes && !(Array.isArray(A.codes) && A.codes.length <= 100 && new Set(A.codes.map((c) => c?.c)).size === A.codes.length && A.codes.every((c) => /^[A-Z0-9]{3,20}$/.test(c?.c) && ["p", "f", "s"].includes(c.t) && (c.t !== "p" || c.v >= 1 && c.v <= 90) && (c.t !== "f" || c.v >= 1) && (!c.end || /^\d{4}-\d\d-\d\d$/.test(c.end))))) no("كود التخفيض غالط.");
  if (A?.block && !(Array.isArray(A.block) && A.block.length <= 2e3 && A.block.every((p) => typeof p === "string"))) no("الأرقام المحظورة غالطة.");
}
async function api(q, env, u, ctx) {
  const P = u.pathname.slice(4), M = q.method;
  if (M !== "GET") {
    const o = q.headers.get("origin");
    if (o && o !== u.origin) throw new Bad("ممنوع.", 403);
  }
  if (P === "/order" && M === "POST") return order(q, env, u, ctx);
  if (P === "/draft" && M === "POST") return draft(q, env);
  if (P === "/code" && M === "POST") {
    const b = await body(q, 3e3);
    if (!calm("c:" + ip(q), 40)) throw new Bad("جرّبتي بزاف. استناي شوية.", 429, "many");
    return J(await codeOf(env, (await site(env)).data, b.c));
  }
  if (P === "/ev" && M === "POST") {
    const b = await body(q, 4e3);
    if (!calm(ip(q), 900)) return J({ ok: 1 });
    if (Array.isArray(b.br)) {
      const L = b.br.filter((x) => /^[\w-]{8,40}$/.test(x)).slice(0, 20);
      if (L.length) await env.DB.prepare(`UPDATE evlog SET br=1 WHERE id>(SELECT MAX(id) FROM evlog)-300 AND br=0 AND eid IN (${L.map(() => "?").join()})`).bind(...L).run();
      return J({ ok: 1 });
    }
    if (b.f === 1) {
      ctx.waitUntil(bump(env, "f").catch(() => {
      }));
      return J({ ok: 1 });
    }
    if (typeof b.x === "string") {
      if (calm("x:" + ip(q), 3)) ctx.waitUntil((async () => {
        await bump(env, "x");
        const l = (await get(env, "errs"))?.v || [];
        await put(env, "errs", [{ t: Date.now(), m: str(b.x, 200), b: str(b.b, 20) }, ...l].slice(0, 20));
      })().catch(() => {
      }));
      return J({ ok: 1 });
    }
    if (!EVN.includes(b.n) || !/^[\w-]{8,40}$/.test(b.id)) throw new Bad("غالط.");
    const s = (await site(env)).data, items = (Array.isArray(b.c) ? b.c : []).slice(0, 20).map((x) => {
      const p = s.products.find((p2) => p2.id === x?.[0]);
      return p && { id: p.id, n: Math.max(1, Math.min(20, Math.floor(+x[1]) || 1)), price: p.price };
    }).filter(Boolean);
    const h = b.own ? [] : (Array.isArray(b.h) ? b.h : []).filter((k) => /^[vsc]$/.test(k) || String(k).startsWith("s:") && items.some((l) => l.id === k.slice(2))).slice(0, 3);
    ctx.waitUntil(Promise.all([fire(env, q, u, s.store, { ev: b.n, eid: b.id, items, s: b.n === "Search" ? str(b.s, 60) : "", t: b.t === 1, own: !!b.own }), ...h.map((k) => bump(env, k))]).catch((e) => console.error(e?.stack || e)));
    return J({ ok: 1 });
  }
  if (P === "/track" && M === "POST") {
    const b = await body(q, 1e3), ref = str(b.ref, 20).toUpperCase().replace(/\s/g, ""), phone = phoneOf(b.phone);
    if (!await under(env, "t:" + ip(q), 20, 900)) throw new Bad("محاولات كثيرة. استناي ربع ساعة.", 429, "many");
    const r = phone && await env.DB.prepare("SELECT doc,trk FROM orders WHERE ref=? AND phone=?").bind(ref, phone).first();
    if (!r) throw new Bad("ما لقيناش طلب بهذا الرقم والهاتف. تأكدي منهم وعاودي.", 404, "none");
    const o = JSON.parse(r.doc), T = { "جديد": [0, "وصلنا طلبك، راح نتصلو بيك"], "ما ردّش": [0, "عيطنالك وما رديتيش، راح نعاودو"], "مؤكد": [1, "تأكد طلبك ونوجدوه"], "مع شركة التوصيل": [2, "طلبك عند شركة التوصيل"], "تم التسليم": [3, "وصلك طلبك"], "مرتجع": [-1, "رجع الطلب للمحل"], "ملغي": [-1, "الطلب تلغى"] }[o.st] || [0, "وصلنا طلبك"];
    return J({ step: T[0], msg: T[1], trk: r.trk || "", total: o.total, items: (o.items || []).map((l) => ({ name: l.name, size: l.size, color: l.color, n: l.n })) });
  }
  if (P === "/communes" && M === "GET") {
    const w = +u.searchParams.get("w");
    if (!allCommunes[w]) throw new Bad("الولاية غير معروفة.", 404);
    return J({ list: (await communes(env, w)).map((x) => x.slice(0, 2)) }, 200, { "cache-control": "public, max-age=600" });
  }
  if (P === "/me") {
    const ok = await owner(q, env), c = await get(env, "pass");
    return J({ ok, fresh: !ok && !c, mail: ok ? c?.v.mail || env.OWNER_EMAIL || "" : void 0, dhd: ok ? !!await dhd(env) : void 0 });
  }
  if ((P === "/login" || P === "/setup") && M === "POST") {
    const b = await body(q, 2e3);
    if (!await under(env, "l:" + ip(q), 8, 900) || !await under(env, "l:all", 300, 86400)) throw new Bad("محاولات كثيرة. استنى ربع ساعة.", 429, "many");
    const c = await get(env, "pass");
    if (P === "/setup") {
      if (c) throw new Bad("كلمة السر محطوطة من قبل. ادخل بها.", 409);
      if (!env.SETUP_CODE || !same(await sha(String(b.code)), await sha(env.SETUP_CODE))) throw new Bad("الرابط غالط.", 403);
      if (!await mailOk(env, b.mail)) throw new Bad("هذا البريد ماشي تاع صاحب المحل.", 403, "mail");
      await setPass(env, b.pass);
    } else {
      const good = await mailOk(env, b.mail, c) && !!c && same(await pw(env, c.v.salt, String(b.pass || "").slice(0, 200)), c.v.h);
      if (!good) throw new Bad("البريد ولا كلمة السر غالطين.", 403, "pass");
    }
    await env.DB.prepare("DELETE FROM hits WHERE k=? OR exp<?").bind("l:" + ip(q), Date.now()).run();
    await env.DB.prepare("DELETE FROM sess WHERE exp<?").bind(Date.now()).run();
    return J({ ok: 1 }, 200, await session(env, u));
  }
  if (!await owner(q, env)) throw new Bad("ادخل بكلمة السر.", 401, "login");
  if (P === "/sess" && M === "GET") {
    const me = await sha(cookie(q));
    return J({ list: (await env.DB.prepare("SELECT h,exp FROM sess WHERE exp>? ORDER BY exp DESC LIMIT 30").bind(Date.now()).all()).results.map((r) => ({ ts: r.exp - 7776e6, me: r.h === me })) });
  }
  if (P === "/px" && M === "GET") {
    const log = (await env.DB.prepare("SELECT ts,ev,pid,val,own,br,res FROM evlog ORDER BY id DESC LIMIT 60").all()).results, n = (await env.DB.prepare("SELECT ev,COUNT(*) n FROM evlog WHERE id>=? GROUP BY ev").bind(day0()).all()).results;
    if (u.searchParams.has("log")) return J({ log, n });
    const L = Object.entries((await get(env, "capi"))?.v || {}), tc = (await get(env, "tcode"))?.v, sum = (k) => env.DB.prepare("SELECT COUNT(*) n,SUM(json_extract(res,?1)=1) ok FROM evlog WHERE id>=?2 AND ts>?3 AND json_extract(res,?1) IS NOT NULL").bind(`$."${k}"`, day0() - 1e5, Date.now() - 864e5).first();
    return J({ log, n, tc: tc && tc.exp > Date.now() ? tc : null, capi: Object.fromEntries(await Promise.all(L.map(async ([k, c]) => {
      const s = await sum(k);
      return [k, { ph: !!c.ph, tail: c.t.slice(-4), n: s?.n || 0, ok: s?.ok || 0 }];
    }))) });
  }
  const px = P.match(/^\/px\/(\d{10,20})(\/test)?$/);
  if (px) {
    const id = px[1], cf = (await get(env, "capi"))?.v || {}, st = await site(env), code = (c) => {
      c = str(c, 40).toUpperCase();
      if (c && !/^TEST\d{1,12}$/.test(c)) throw new Bad("رمز الاختبار يبدا بـ TEST ومن بعد أرقام.");
      return c;
    }, try1 = (e, items) => event(q, u, { ev: e, eid: "test-" + rnd(8), items });
    if (px[2] && M === "POST") {
      if (!cf[id]) throw new Bad("اربط الخادم أولاً.", 409);
      if (!calm("t:" + id, 40)) throw new Bad("جرّبت بزاف. استنى شوية.", 429, "many");
      const c = code((await body(q, 300)).code), p = st.data.products.find((p2) => p2.id === st.data.store.hero) || st.data.products[0];
      const n = await graph(env, id, cf[id].t, [try1("PageView"), ...p ? [try1("ViewContent", [{ id: p.id, n: 1, price: p.price }])] : []], c);
      if (c) await put(env, "tcode", { id, c, exp: Date.now() + 36e5 });
      return J({ n });
    }
    if (px[2] && M === "DELETE") {
      await put(env, "tcode", { exp: 0 });
      return J({ ok: 1 });
    }
    if (!px[2] && M === "PUT") {
      const b = await body(q, 3e3);
      if ("token" in b) {
        const t = str(b.token, 1e3).replace(/^bearer\s+/i, "");
        if (!/^[\w|.-]{20,}$/.test(t)) throw new Bad("الصق الرمز كامل، بلا فراغات.");
        if (!pixels({ pixels: (st.data.store.pixels || pixels(st.data.store)).map((p) => ({ id: p.id })) }).some((p) => p.id === id)) throw new Bad("هذا البيكسل ما كاينش في الموقع.", 404);
        if (!calm("t:" + id, 40)) throw new Bad("جرّبت بزاف. استنى شوية.", 429, "many");
        await graph(env, id, t, [try1("PageView")]);
        cf[id] = { ...cf[id], t };
      }
      if (!cf[id]) throw new Bad("اربط الخادم أولاً.", 409);
      if ("ph" in b) cf[id].ph = !!b.ph;
      await put(env, "capi", cf);
      return J({ ok: 1 });
    }
    if (!px[2] && M === "DELETE") {
      delete cf[id];
      await put(env, "capi", cf);
      return J({ ok: 1 });
    }
  }
  if (P === "/logout" && M === "POST" && q.headers.get("content-type")?.includes("json") && (await body(q.clone(), 200)).others) {
    await env.DB.prepare("DELETE FROM sess WHERE h<>?").bind(await sha(cookie(q))).run();
    return J({ ok: 1 });
  }
  if (P === "/logout" && M === "POST") {
    await env.DB.prepare("DELETE FROM sess WHERE h=?").bind(await sha(cookie(q))).run();
    return J({ ok: 1 }, 200, { "set-cookie": "s=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict" });
  }
  if (P === "/pass" && M === "POST") {
    const b = await body(q, 2e3), c = await get(env, "pass");
    if (!await under(env, "l:" + ip(q), 8, 900)) throw new Bad("محاولات كثيرة. استنى ربع ساعة.", 429, "many");
    if (!same(await pw(env, c.v.salt, String(b.old || "").slice(0, 200)), c.v.h)) throw new Bad("كلمة السر القديمة غالطة.", 403, "pass");
    const mail = b.mail === void 0 ? c.v.mail : email(b.mail);
    if (!b.pass) {
      if (mail === (c.v.mail || env.OWNER_EMAIL)) throw new Bad("اكتب كلمة السر الجديدة.");
      await put(env, "pass", { ...c.v, mail });
      return J({ ok: 1 });
    }
    await setPass(env, b.pass, mail);
    return J({ ok: 1 }, 200, await session(env, u));
  }
  if (P === "/site" && M === "GET") {
    const { data, rev } = await site(env);
    return J({ data, rev });
  }
  if (P === "/site" && M === "PUT") {
    const b = await body(q, 9e5), d = b.data;
    if (!d?.store?.name || !Array.isArray(d.products) || !Array.isArray(d.deps)) throw new Bad("معلومات ناقصة.");
    delete d.srv;
    delete d.rev;
    delete d.store.hc;
    if (d.adm === void 0) d.adm = (await site(env)).data.adm;
    shopOk(d);
    if (d.store.pixels) {
      const L = d.store.pixels;
      if (!Array.isArray(L) || L.length > 10 || new Set(L.map((p) => p?.id)).size !== L.length || !L.every((p) => /^\d{10,20}$/.test(p?.id))) throw new Bad("رقم البيكسل غالط.");
      d.store.pixels = L.map((p) => ({ id: p.id, name: str(p.name, 40), on: p.on !== false }));
    }
    if (d.store.pixel && !/^\d{10,20}$/.test(d.store.pixel)) throw new Bad("رقم البيكسل غالط.");
    const r = await env.DB.prepare("INSERT INTO kv(k,v,n,ts) SELECT 'site',?1,1,?2 WHERE ?3=0 OR EXISTS(SELECT 1 FROM kv WHERE k='site') ON CONFLICT(k) DO UPDATE SET v=?1,n=n+1,ts=?2 WHERE n=?3 RETURNING n").bind(JSON.stringify(d), Date.now(), +b.rev || 0).first();
    if (!r) throw new Bad("تبدّل الموقع من جهاز آخر. حدّث الصفحة وأعد.", 409, "conflict");
    return J({ rev: r.n });
  }
  if (P === "/img" && M === "POST") {
    const t = q.headers.get("content-type"), a = await q.arrayBuffer(), h = hex(a.slice(0, 12));
    if (!(t === "image/webp" && h.startsWith("52494646") && h.endsWith("57454250") || t === "image/jpeg" && h.startsWith("ffd8ff"))) throw new Bad("الصورة لازم تكون WebP ولا JPEG.");
    if (a.byteLength > 18e5) throw new Bad("الصورة كبيرة بزاف.", 413, "too_large");
    const id = (await sha(a)).slice(0, 24) + (t === "image/webp" ? ".webp" : ".jpg");
    await env.DB.prepare("INSERT OR IGNORE INTO img(id,type,b,ts) VALUES(?,?,?,?)").bind(id, t, a, Date.now()).run();
    return J({ url: "/i/" + id });
  }
  if (P === "/stats" && M === "GET") {
    const n = Math.min(90, Math.max(1, +u.searchParams.get("days") || 30));
    return J({ list: (await env.DB.prepare("SELECT d,k,n FROM stats WHERE d>=? ORDER BY d").bind(day(Date.now() - (n - 1) * 864e5)).all()).results });
  }
  if (P === "/orders" && M === "GET") {
    const { results } = await env.DB.prepare("SELECT * FROM orders ORDER BY ts DESC,id LIMIT 1000 OFFSET ?").bind(Math.max(0, Math.floor(+u.searchParams.get("from")) || 0)).all(), dr = (await env.DB.prepare("SELECT phone,ts,upd,st,doc FROM drafts WHERE upd<? ORDER BY upd DESC LIMIT 300").bind(Date.now() - IDLE).all()).results;
    return J({ list: results.map(view), dr: dr.map((r) => ({ ...JSON.parse(r.doc), phone: r.phone, ts: r.ts, upd: r.upd, st: r.st })) });
  }
  const dm = P.match(/^\/drafts\/(0[567]\d{8})$/);
  if (dm && M === "PATCH") {
    const st = (await body(q, 200)).st;
    if (!["", "c", "r", "n"].includes(st)) throw new Bad("حالة غير معروفة.");
    await env.DB.prepare("UPDATE drafts SET st=? WHERE phone=?").bind(st, dm[1]).run();
    return J({ ok: 1 });
  }
  if (dm && M === "DELETE") {
    await env.DB.prepare("DELETE FROM drafts WHERE phone=?").bind(dm[1]).run();
    return J({ ok: 1 });
  }
  if (P === "/dhd" && M === "PUT") {
    const key = str((await body(q, 4e3)).key, 2e3).replace(/^bearer\s+/i, "");
    if (!key || /\s/.test(key)) throw new Bad("الصق المفتاح (API) كامل بلا فراغات.");
    let last;
    for (const host of env.DHD_HOSTS ? env.DHD_HOSTS.split(",") : HOSTS) try {
      const l = rows(await eco({ host, key }, "GET", "/get/wilayas", {}, 9e3)).filter((x) => x.wilaya_id);
      if (!l.length) throw new Eco("DHD ما رجّعتش الولايات.", true);
      await put(env, "dhd", { host, key });
      await env.DB.prepare("DELETE FROM kv WHERE k LIKE 'com:%'").run();
      return J({ ok: 1, n: l.length });
    } catch (e) {
      if (!last || e.message.includes("المفتاح")) last = e;
    }
    throw new Bad(last.message, 502, "dhd");
  }
  if (P === "/dhd" && M === "DELETE") {
    await put(env, "dhd", { off: 1 });
    await env.DB.prepare("DELETE FROM kv WHERE k LIKE 'com:%'").run();
    return J({ ok: 1 });
  }
  if (P === "/dhd/fees" && M === "POST") {
    const b = await eco(await need(env), "GET", "/get/fees").catch((e) => {
      throw new Bad(e.message, 502, "dhd");
    }), f = {}, n = (v) => +v > 0 ? Math.round(+v) : null;
    for (const r of rows({ data: b.livraison })) if (r.wilaya_id >= 1 && r.wilaya_id <= WIL.length) f[+r.wilaya_id] = [n(r.tarif), n(r.tarif_stopdesk)];
    if (!Object.keys(f).length) throw new Bad("DHD ما رجّعتش الأسعار.", 502, "dhd");
    return J({ fees: f });
  }
  if (P === "/dhd/track" && M === "POST") {
    await need(env);
    return J({ n: await trackAll(env) });
  }
  const m = P.match(/^\/orders\/(o[0-9a-z]{6,24})(?:\/(ship|valid|unship|label))?$/);
  if (m) {
    const [, id, act] = m, r = await env.DB.prepare("SELECT * FROM orders WHERE id=?").bind(id).first(), save = (o) => env.DB.prepare("UPDATE orders SET doc=?,ref=?,phone=? WHERE id=?").bind(JSON.stringify(o), o.ref, o.phone, id).run();
    if (!act && M === "PUT") {
      const b = await body(q, 4e4);
      if (r) await save(clean(b, JSON.parse(r.doc)));
      else {
        const o = clean(b, {});
        if (!o.ref || !o.name || !o.phone) throw new Bad("الطلب ناقص.");
        o.st ||= ST[0];
        o.ts ||= Date.now();
        await env.DB.prepare("INSERT INTO orders(id,ref,phone,ts,doc) VALUES(?,?,?,?,?)").bind(id, o.ref, o.phone, o.ts, JSON.stringify(o)).run();
      }
      return J({ ok: 1 });
    }
    if (!r) throw new Bad("الطلب ما كاينش.", 404);
    if (!act && M === "PATCH") {
      await save(clean(await body(q, 4e4), JSON.parse(r.doc)));
      return J({ ok: 1 });
    }
    if (!act && M === "DELETE") {
      await env.DB.prepare("DELETE FROM orders WHERE id=?").bind(id).run();
      return J({ ok: 1 });
    }
    if (act === "ship" && M === "POST") return J({ trk: await ship(env, id, (await body(q, 200)).force === true) });
    if (!r.trk) throw new Bad("هذا الطلب مازال ما تبعثش لـ DHD.", 409);
    const cfg = await need(env), call = (...a) => eco(cfg, ...a).catch((e) => {
      throw new Bad(e.message, 502, "dhd");
    });
    if (act === "valid" && M === "POST") {
      await call("POST", "/valid/order", { tracking: r.trk });
      await env.DB.prepare("UPDATE orders SET val=1,dmsg='تأكد الشحن عند DHD' WHERE id=?").bind(id).run();
      return J({ ok: 1 });
    }
    if (act === "unship" && M === "POST") {
      await call("DELETE", "/delete/order", { tracking: r.trk });
      await env.DB.prepare("UPDATE orders SET dst=NULL,trk=NULL,val=0,dmsg=NULL,doc=json_set(doc,'$.st','مؤكد') WHERE id=?").bind(id).run();
      return J({ ok: 1 });
    }
    if (act === "label" && M === "GET") {
      const f = await call("GET", "/get/order/label", { tracking: r.trk });
      if (!(f instanceof Response)) throw new Bad("الملصق مازال ما وجدش.", 502, "dhd");
      return new Response(f.body, { headers: { "content-type": "application/pdf", "content-disposition": `inline; filename="${r.trk.replace(/[^\w-]/g, "")}.pdf"`, "cache-control": "no-store", "x-content-type-options": "nosniff" } });
    }
  }
  throw new Bad("ما كاينش.", 404);
}
var CSP = "default-src 'none'; script-src 'self' https://connect.facebook.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob: https://www.facebook.com; media-src 'self'; connect-src 'self' https://www.facebook.com https://connect.facebook.net; frame-src https://www.facebook.com; form-action 'self' https://www.facebook.com; manifest-src 'self'; base-uri 'none'; frame-ancestors 'none'";
async function page(env, u, pid) {
  const { data, rev } = await site(env), p = pid && data.products.find((p2) => p2.id === pid && !p2.hide);
  if (pid && !p) return Response.redirect(u.origin + "/", 302);
  const s = data.store, t = p ? p.name + " | " + s.name : s.mt || s.name, ds = p ? p.desc : s.md || s.about, im = (p || data.products.find((x) => x.id === s.hero) || data.products[0])?.img?.[0], og = im ? new URL(im, u.origin).href : "";
  const { adm, ...pub } = data, js = JSON.stringify({ ...pub, store: { ...s, ...adm?.codes?.some((c) => c.on !== false && !(c.end && c.end < day())) && { hc: 1 } }, srv: true, rev }).replace(/</g, "\\u003c");
  return new Response(`<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(t)}</title>${data.products.some((x) => x.demo) ? '<meta name="robots" content="noindex">' : ""}<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(ds)}"><meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(ds)}"><meta property="og:type" content="website"><meta property="og:url" content="${esc(u.origin + u.pathname)}">${og ? `<meta property="og:image" content="${esc(og)}">` : ""}<meta name="theme-color" content="#d40f6b">${s.gv ? `<meta name="google-site-verification" content="${esc(s.gv)}">` : ""}
<link rel="icon" href="/icon.svg"><link rel="manifest" href="/app.webmanifest"><link rel="apple-touch-icon" href="/icon-192.png"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${esc(FONT)}"><style id="css">${css}</style></head><body><div id="site">${bodyHtml}</div>
<script type="application/json" id="data">${js}<\/script><script id="app" src="/app.js?v=${V}"><\/script></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache", "content-security-policy": CSP, "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin", "strict-transport-security": "max-age=31536000" } });
}
export default {
  async fetch(q, env, ctx) {
    const u = new URL(q.url);
    try {
      if (u.pathname.startsWith("/api/")) return await api(q, env, u, ctx);
      if (q.method !== "GET" && q.method !== "HEAD") return new Response("", { status: 405 });
      if (u.pathname.startsWith("/i/")) {
        const r = await env.DB.prepare("SELECT type,b FROM img WHERE id=?").bind(u.pathname.slice(3)).first();
        return r ? new Response(new Uint8Array(r.b), { headers: { "content-type": r.type, "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } }) : new Response("", { status: 404 });
      }
      const f = Object.hasOwn(files, u.pathname) && files[u.pathname];
      if (f) {
        const h = { "content-type": f[1], "cache-control": u.searchParams.has("v") ? u.searchParams.get("v") === V ? "public, max-age=31536000, immutable" : "no-store" : "public, max-age=604800", etag: `"${f[2]}"`, "x-content-type-options": "nosniff" };
        return (q.headers.get("if-none-match") || "").includes(f[2]) ? new Response(null, { status: 304, headers: h }) : new Response(f[0], { headers: h });
      }
      if (u.pathname.startsWith("/img/") && !/^\/img\/u/.test(u.pathname)) return new Response("not found", { status: 404, headers: { "cache-control": "no-store" } });
      if (u.pathname === "/app.webmanifest") {
        const s = (await site(env)).data.store;
        return new Response(JSON.stringify({ name: s.name, short_name: s.name, description: s.about, lang: "ar", dir: "rtl", start_url: "/", display: "standalone", background_color: "#ffffff", theme_color: "#d40f6b", icons: [192, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose: "any" })) }), { headers: { "content-type": "application/manifest+json; charset=utf-8", "cache-control": "public, max-age=3600" } });
      }
      const m = u.pathname.match(/^\/p\/([\w-]{1,40})$/);
      if (u.pathname === "/" || m) return await page(env, u, m?.[1]);
      if (u.pathname === "/robots.txt") return new Response(`User-agent: *
Disallow: /api/
Sitemap: ${u.origin}/sitemap.xml
`, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
      if (u.pathname === "/sitemap.xml") {
        const { data } = await site(env);
        return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["/", ...data.products.filter((p) => !p.hide).map((p) => "/p/" + p.id)].map((p) => `<url><loc>${esc(u.origin + p)}</loc></url>`).join("")}</urlset>`, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
      }
      return Response.redirect(u.origin + (/^\/(login|admin|orders)\/?$/i.test(u.pathname) ? "/#orders" : "/"), 302);

    } catch (e) {
      if (e instanceof Bad) return J({ msg: e.message, code: e.code }, e.status);
      console.error(e?.stack || e);
      return u.pathname.startsWith("/api/") ? J({ msg: "وقع مشكل. أعد المحاولة.", code: "err" }, 500) : new Response("وقع مشكل. أعد المحاولة بعد لحظة.", { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } });
    }
  },
  async scheduled(_, env) {
    const t = Date.now(), del = (sql, v) => env.DB.prepare(sql).bind(v).run().catch(() => {
    });
    await del("DELETE FROM hits WHERE exp<?", t);
    await del("DELETE FROM drafts WHERE upd<?", t - 2592e6);
    await del("DELETE FROM evlog WHERE id<?", day0() - 7e5);
    await trackAll(env, 20);
  }
};
