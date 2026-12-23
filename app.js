/* ============================================================
   Dunk Plan - app.js
   Order: helpers -> state/storage -> BW swaps + guides -> profile -> program model ->
          progress -> timer ring -> UI helpers -> views (Home/Player/Plan/Progress/Settings) ->
          sheets (move/guide) -> render -> backup -> events -> init
   Requires data.js to be loaded first.
   ============================================================ */

(function () {
  "use strict";
  // Constants (DAYS, TEMPO, MAXJ, DEMO_MAP, MOVES, BW_MAP, BW_MATCH) and the two program datasets (DATA, DATA_BASIC) are defined in data.js.
  const $ = (s) => document.querySelector(s);
  const esc = (s) =>
    String(s == null ? "" : s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );

  /* ---------- dates (local time) ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parse = (s) => {
    const a = s.split("-").map(Number);
    return new Date(a[0], a[1] - 1, a[2]);
  };
  const addDays = (s, n) => {
    const d = parse(s);
    d.setDate(d.getDate() + n);
    return iso(d);
  };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const today = () => iso(new Date());
  const mondayOf = (s) => {
    const d = parse(s);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return iso(d);
  };
  const fmt = (s) =>
    parse(s).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
  const todayName = () => DAYS[(new Date().getDay() + 6) % 7];

  /* ---------- state ---------- */
  // pain, force and overrideLog are no longer read (spec 15); they stay so older saves and backups keep them.
  const defState = () => ({
    v: 1,
    started: false,
    phase: "Phase 1",
    week: 1,
    weekStart: mondayOf(today()),
    sets: {},
    kg: {},
    pain: {},
    heights: [],
    overrides: {},
    done: {},
    lastKg: {},
    logMeta: {},
    bw: {},
    stage: { plant: 1 },
    clean: {},
    ran: {},
    tests: [],
    touches: [],
    settings: { autoRest: true, profile: "youth", games: [], gameDates: [], noGame: [], practices: [], practiceDates: [], noPractice: [], p2Init: false },
    force: {},
    overrideLog: [],
    clock: null,
    warm: null,
    pos: null,
  });
  function normalize(r) {
    const d = defState();
    const o = Object.assign(d, r || {});
    o.settings = Object.assign(d.settings, (r && r.settings) || {});
    const st = o.settings,
      isDate = (x) => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
    if (st.profile !== "adult") st.profile = "youth";
    st.games = Array.isArray(st.games) ? st.games.filter((x) => DAYS.includes(x)) : [];
    st.gameDates = Array.isArray(st.gameDates) ? st.gameDates.filter(isDate) : [];
    st.noGame = Array.isArray(st.noGame) ? st.noGame.filter(isDate) : [];
    st.practices = Array.isArray(st.practices) ? st.practices.filter((x) => DAYS.includes(x)) : [];
    st.practiceDates = Array.isArray(st.practiceDates) ? st.practiceDates.filter(isDate) : [];
    st.noPractice = Array.isArray(st.noPractice) ? st.noPractice.filter(isDate) : [];
    st.p2Init = !!st.p2Init;
    o.overrideLog = Array.isArray(o.overrideLog)
      ? o.overrideLog.filter((x) => x && isDate(x.d) && typeof x.sid === "string")
      : [];
    const pl = parseInt(o.stage && o.stage.plant, 10);
    const up = o.stage && typeof o.stage.up === "string" ? o.stage.up : "";
    o.stage = { plant: pl >= 1 && pl <= 5 ? pl : 1 };
    if (up) o.stage.up = up; // "<sid>:<o>" of the tap that last raised the stage (for undo)
    const cm = (x) => typeof x === "number" && x >= 100 && x <= 400;
    o.tests = Array.isArray(o.tests)
      ? o.tests.filter((x) => x && isDate(x.d) && cm(x.reach) && cm(x.standTouch) && cm(x.appTouch))
      : [];
    o.touches = Array.isArray(o.touches)
      ? o.touches.filter((x) => x && isDate(x.d) && typeof x.sid === "string" && cm(x.cm))
      : [];
    ["sets", "kg", "pain", "overrides", "done", "lastKg", "bw", "clean", "ran", "force", "logMeta"].forEach((k) => {
      if (!o[k] || typeof o[k] !== "object" || Array.isArray(o[k])) o[k] = {};
    });
    // logMeta (spec 13 §5.3): { "<sid>:<o>": {mv, vr, d} }, the movement + variant actually done
    Object.keys(o.logMeta).forEach((k) => {
      const m = o.logMeta[k];
      if (!m || typeof m.mv !== "string" || typeof m.vr !== "string") delete o.logMeta[k];
    });
    // lastKg moves from exercise names to "mv:vr" (spec 13 §5.5); retired or unknown names are dropped
    const KG_OLD = {
      "Goblet Squat": "squat:goblet",
      Deadlift: P.track === "basic" ? "hinge:suitcase" : "hinge:trapbar",
      "Split Squat": "slsquat:split",
      "Slow Eccentric Step-Down (15-20 cm)": "slsquat:stepdown",
      "Heavy Slow Calf Raise": "calf:heavy",
      "Eccentric Calf Lower": "calf:ecc",
      "Pallof Press Isometric Hold": "trunk:pallof",
    };
    Object.keys(o.lastKg).forEach((k) => {
      if (k.includes(":")) return;
      const nk = KG_OLD[k];
      if (nk && !o.lastKg[nk]) o.lastKg[nk] = o.lastKg[k];
      delete o.lastKg[k];
    });
    // ran: { sid: {c: load ceiling the session started at, d: date} } (scheduling engine)
    Object.keys(o.ran).forEach((k) => {
      const r = o.ran[k];
      if (!r || !(r.c in { NONE: 1, ISO: 1, PRIMER: 1, MOD: 1, FULL: 1 }) || !isDate(r.d)) delete o.ran[k];
    });
    if (!Array.isArray(o.heights)) o.heights = [];
    // clock: workout clock of the session in the Player (spec 05 §3.6.3)
    const ck = o.clock;
    o.clock =
      ck && typeof ck.sid === "string" && typeof ck.ms === "number" && ck.ms >= 0 && typeof ck.at === "number"
        ? { sid: ck.sid, ms: ck.ms, at: 0 } // a clock left running when the app closed stops at its last save
        : null;
    // warm: the warm-up being ticked · pos: the open exercise and its rest, so a reload carries on there (spec 17)
    const wm = o.warm,
      ps = o.pos;
    o.warm = wm && typeof wm.sid === "string" && isDate(wm.d) ? { sid: wm.sid, d: wm.d, on: Array.isArray(wm.on) ? wm.on.map((x) => (x ? 1 : 0)) : [], ok: wm.ok ? 1 : 0 } : null;
    o.pos = ps && typeof ps.sid === "string" && typeof ps.o === "string" ? { sid: ps.sid, o: ps.o, rest: +ps.rest || 0, tot: +ps.tot || 0 } : null;
    if (o.phase !== "Phase 1" && o.phase !== "Phase 2") o.phase = "Phase 1";
    o.week = Math.max(1, parseInt(o.week, 10) || 1);
    if (o.phase === "Phase 1") o.week = Math.min(8, o.week);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.weekStart || "")) o.weekStart = mondayOf(today());
    delete o.athlete;
    delete o.track;
    return o;
  }
  /* ---------- athlete profile + namespaced storage ---------- */
  const LEGACY_KEY = "haydyn_dunk_v1";
  const TRACKS = {
    basic: "Basic",
    advanced: "Advanced",
  };
  // What each gear track needs, shown once under its name (spec 14 §5.9).
  const TRACKSUB = { basic: "Wall, step, dumbbells, band", advanced: "Kettlebells, trap bar, box, step, band" };
  const TRACKSHORT = { basic: "Basic · DB & Bands", advanced: "Advanced · KB & Trap-Bar" };
  const lsGet = (k) => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  };
  const lsSet = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  };
  const lsDel = (k) => {
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  };
  const slugOf = (n) =>
    String(n || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "") || "athlete";
  const cleanName = (n) =>
    String(n || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 20);
  const stateKey = (n, t) => "dunk_v1_" + slugOf(n) + "_" + t;
  const P = { name: "", track: "advanced" };
  const curKey = () => stateKey(P.name, P.track);
  function readState(key) {
    try {
      const r = JSON.parse(localStorage.getItem(key));
      if (r && r.v === 1) return normalize(r);
    } catch (e) {}
    return null;
  }
  // Gear not tapped at first open (spec 16 §5): the track this name already has a plan on, else Basic.
  function savedTrack(nm) {
    if (readState(stateKey(nm, "basic"))) return "basic";
    return readState(stateKey(nm, "advanced")) || (slugOf(nm) === "haydyn" && readState(LEGACY_KEY)) ? "advanced" : "basic";
  }
  function load() {
    if (!P.name) return defState();
    let s = readState(curKey());
    if (!s && slugOf(P.name) === "haydyn" && P.track === "advanced") s = readState(LEGACY_KEY);
    return s || defState();
  }
  (function initProfile() {
    P.name = cleanName(lsGet("dunk_athlete_name"));
    P.track = lsGet("dunk_track") === "basic" ? "basic" : "advanced";
    if (!P.name) {
      const lg = readState(LEGACY_KEY);
      if (lg && lg.started) {
        P.name = "Haydyn";
        P.track = "advanced";
        lsSet("dunk_athlete_name", P.name);
        lsSet("dunk_track", P.track);
      }
    }
  })();
  let S = load();
  function save() {
    if (P.name) lsSet(curKey(), JSON.stringify(S));
  }
  const ui = { view: "home", day: null, focus: null, move: null, wel: null, pl: null, sheet: null };

  /* ---------- bodyweight (BW) swaps ---------- */
  const bwKey = (sid, o) => sid + ":" + o;
  function bwDef(ex) {
    const k = ex.mv + ":" + ex.vr;
    for (const m of BW_MATCH) if (m[0] === k) return BW_MAP[m[1]];
    return null;
  }
  /* ---------- profile + load layering (spec 02 §6.5.1) ---------- */
  const LC_RANK = { NONE: 0, ISO: 1, PRIMER: 2, MOD: 3, FULL: 4 };
  const prof = () => (S.settings.profile === "adult" ? "adult" : "youth");
  // Modify lines (spec 07 §2): a layer that merges an object with md records why the exercise changed today.
  const addMd = (nx, prev, why, md) => {
    nx.mds = (prev.mds || []).concat(md ? [{ why, t: md }] : []);
    delete nx.md;
    return nx;
  };
  // Profile override: ex.pf[profile] merged over the base move (a base-row md is the week's own change).
  function withProfile(ex) {
    const o = ex.pf && ex.pf[prof()];
    if (!o && !ex.md) return ex;
    const b = ex.md ? addMd(Object.assign({}, ex), {}, "This week", ex.md) : ex;
    return o ? addMd(Object.assign({}, b, o), b, prof() === "youth" ? "Youth" : "Adult", o.md) : b;
  }
  // A pre/iso variant is a PRE_MAP id (data.js) or an inline object; null/unknown = none.
  const variantOf = (v) => (typeof v === "string" ? PRE_MAP[v] : v);
  // Only sessions logged before spec 15 ran under a ceiling below FULL; this shows them as they ran.
  // Above the ceiling → pre variant (PRIMER+ ceiling) or iso variant; none → null (skip).
  function withAllowance(ex, ceil) {
    const cap = LC_RANK[ceil] != null ? LC_RANK[ceil] : LC_RANK.FULL;
    if (!ex.lc || (LC_RANK[ex.lc] || 0) <= cap) return ex;
    for (const k of cap >= LC_RANK.PRIMER ? ["pre", "iso"] : ["iso"]) {
      const v = variantOf(ex[k]);
      if (!v || typeof v !== "object") continue;
      const nx = addMd(Object.assign({}, ex, v, { scaled: k }), ex, "Light day", v.md);
      delete nx.pre;
      delete nx.iso;
      if ((LC_RANK[nx.lc] || 0) <= cap) return nx;
    }
    return null;
  }
  function withBW(sid, ex) {
    const b = S.bw[bwKey(sid, ex.o)] && bwDef(ex);
    if (!b) return ex;
    return addMd(Object.assign({}, ex, {
      vr: b.vr || ex.vr,
      t: b.t,
      u: b.u,
      c: b.c,
      tp: b.tp,
      q: b.q,
      cat: b.cat,
      sp: b.sp,
      l: "BW",
      per: b.per || "",
      bwd: b,
    }), ex, "No equipment", b.md);
  }
  // The exercise as it is right now: profile → alternation → BW swap. null = not in this profile's session.
  // Phase 2 alternation (spec 04 §6.2): ex.alt.odd / ex.alt.even by season-week parity.
  function withAlt(sid, ex) {
    const w = seasonWk(sid),
      o = ex.alt && w && ex.alt[w % 2 ? "odd" : "even"];
    if (!ex.alt || !w) return ex;
    const nx = addMd(Object.assign({}, ex, o || {}), ex, "This week", o && o.md);
    delete nx.alt;
    return nx;
  }
  function effEx(sid, ex, ceil) {
    const p = withAlt(sid, withProfile(ex));
    if (p.off) return null; // a profile can drop a row (spec 07: adults run the test on Wed, not Fri)
    const a = withAllowance(p, ceil || ceilOf(sid));
    return a && withBW(sid, a);
  }

  /* ---------- demo videos + 1-rep guides ---------- */
  const wl = (l) => (/^\d/.test(String(l)) ? l + " kg" : String(l).replace(/(\d[\d-]*)$/, "$1 kg"));
  // Demo + explainer of the variant being done (spec 13 §5.2); a variant without its own clip shows the default's.
  function demoIds(i) {
    const v = moveVr(i.e.mv, i.e.vr);
    return v ? v.dm.slice() : [];
  }
  const stepsOf = (txt) =>
    String(txt)
      .split(/\s+(?=\d\.\s)/)
      .map((s) => s.replace(/^\d\.\s*/, ""));
  const isExpl = (id) => / · Explainer$/.test(id);
  function guideOf(i) {
    const ids = demoIds(i).filter((id) => !isExpl(id)); // explainers share their demo's guide
    // Setup · 3-4 steps · key cue · what not to do (spec 05 §7.6)
    const one = (g, id) => ({ id, set: g.set || "", steps: stepsOf(g.r), k: g.k || "", x: g.x || "", nx: g.nx || "", url: id ? DEMO_MAP[id].u : "" });
    if (i.e.bwd && i.e.bwd.r) return [one(i.e.bwd, ids[0] || "")];
    return ids.map((id) => one(DEMO_MAP[id], id));
  }
  /* ---------- Video Library index (spec 08 §4.3) ----------
     One entry per movement (spec 13). Hand tags (mg, why, al; eq and clips per variant) come from MOVES; type, P1–P8,
     where it appears, sessions and Modify lines are derived from the program data, for one gear track + profile. */
  const LIB_WHERE = ["Block 1", "Block 2", "In-season", "Holds", "No-equipment swap"];
  const LIB_TYPES = ["Jump", "Strength", "Hold", "Test"];
  const libCache = {};
  // Movement name → id (spec 13: the Library and the Player name movements, not variants).
  const MV_BY_N = {};
  Object.keys(MOVES).forEach((k) => (MV_BY_N[MOVES[k].n] = k));
  const eqOf = (eq, track) => (Array.isArray(eq) ? eq : (eq && eq[track]) || []);
  function libIndex(track, profile) {
    track = track === "basic" ? "basic" : track === "advanced" ? "advanced" : P.track === "basic" ? "basic" : "advanced";
    profile = profile === "adult" || profile === "youth" ? profile : prof();
    const ck = track + "|" + profile;
    if (libCache[ck]) return libCache[ck];
    const occ = {}; // mv -> [{ track, p, s, row, kind }]
    const put = (o) => o.row.mv && (occ[o.row.mv] = occ[o.row.mv] || []).push(o);
    const T = { advanced: DATA, basic: DATA_BASIC };
    const mdsOf = {}; // mv -> { "why|t": {why, t} } for this track + profile
    const bwUse = {}; // mv -> Set of variants the no-equipment swap brings in (this track)
    const addM = (mv, why, t) => {
      if (!mv || !t) return;
      (mdsOf[mv] = mdsOf[mv] || {})[why + "|" + t] = { why, t };
    };
    for (const tk of ["advanced", "basic"])
      for (const s of T[tk].sessions)
        for (const e of s.ex)
          for (const p of ["youth", "adult"]) {
            const po = (e.pf || {})[p],
              v = Object.assign({}, e, po || {});
            if (v.off) continue;
            const mine = tk === track && p === profile,
              vers = [v];
            if (v.alt) for (const k of ["odd", "even"]) if (v.alt[k]) vers.push(Object.assign({}, v, v.alt[k], { altMd: v.alt[k].md }));
            vers.forEach((x, j) => {
              put({ track: tk, p, s, row: x, kind: j ? "alt" : "row" });
              const b = bwDef(x);
              if (b && b.vr && tk === track) (bwUse[x.mv] = bwUse[x.mv] || new Set()).add(b.vr);
              if (!mine) return;
              if (!j && e.md && x.mv === e.mv) addM(x.mv, "This week", e.md);
              if (!j && po && po.md) addM(x.mv, p === "youth" ? "Youth" : "Adult", po.md);
              if (j && x.altMd) addM(x.mv, "This week", x.altMd);
              if (x.max && x.mx && x.mx.md) addM(x.mv, "Max week", x.mx.md);
              if (b && b.md) addM(x.mv, "No equipment", b.md);
            });
          }
    HOLDS.ex.forEach((e) => {
      for (const tk of ["advanced", "basic"]) for (const p of ["youth", "adult"]) put({ track: tk, p, s: HOLDS, row: e, kind: "holds" });
    });
    for (const tk of ["advanced", "basic"]) for (const p of ["youth", "adult"]) put({ track: tk, p, s: null, row: MONTHLY_EX, kind: "monthly" });
    const out = Object.keys(MOVES).map((mv) => {
      const M = MOVES[mv],
        name = M.n,
        os = occ[mv] || [],
        rows = os.map((o) => o.row),
        here = os.filter((o) => o.track === track && o.p === profile);
      const where = new Set();
      os.forEach((o) => {
        if (o.kind === "holds") where.add("Holds");
        else if (o.kind === "monthly" || (o.s && o.s.phase === "Phase 2")) where.add("In-season");
        else if (o.s) where.add(o.s.week <= 4 ? "Block 1" : "Block 2");
      });
      if (bwUse[mv]) where.add("No-equipment swap");
      const test = rows.some((r) => exType(r) === "Test"),
        jump = rows.some((r) => exType(r) === "Jump");
      const type = test ? "Test" : jump ? "Jump" : rows.length && rows.every((r) => r.u === "sec") ? "Hold" : "Strength";
      const mp = test ? [] : [...new Set(rows.flatMap((r) => r.mp || []).map(Number))].sort((a, b) => a - b);
      const foot = [...new Set(rows.map((r) => r.foot).filter(Boolean))].sort();
      const profs = new Set(os.map((o) => o.p));
      const adultOnly = profs.size === 1 && profs.has("adult");
      // sessions for this athlete (Phase 1 weeks + Phase 2 micros), one per session key
      const seen = new Set(),
        sessions = [];
      here.forEach((o) => {
        if (!o.s || !o.s.key || seen.has(o.s.key) || o.kind === "holds") return;
        seen.add(o.s.key);
        sessions.push({ sid: o.s.key, phase: o.s.phase, week: o.s.week, day: o.s.day, title: ((o.s.pf && o.s.pf[profile]) || {}).title || o.s.title });
      });
      // variant clips (spec 13 §6): this athlete's first variant, then this track's, then the rest; explainers last
      const vUsed = new Set(os.filter((o) => o.track === track).map((o) => o.row.vr));
      (bwUse[mv] || []).forEach((v) => vUsed.add(v));
      const first = here[0] ? here[0].row.vr : M.def,
        order = Object.keys(M.vr).sort((a, b) => (b === first) - (a === first) || vUsed.has(b) - vUsed.has(a));
      const mains = [],
        expls = [];
      order.forEach((k) => {
        const v = M.vr[k];
        if (!v.dm) return;
        mains.push({ id: v.dm[0], lab: v.l || "Demo", vr: k });
        if (v.dm[1]) expls.push({ id: v.dm[1], lab: "Explainer", vr: k });
      });
      const ids = mains.concat(expls).filter((x) => DEMO_MAP[x.id]);
      const eq = [...new Set([...vUsed].flatMap((k) => (M.vr[k] ? eqOf(M.vr[k].eq, track) : [])))];
      const r0 = here[0] ? here[0].row : rows[0] || {};
      return {
        name,
        mv,
        short: shortN(name),
        ids,
        ql: M.ql,
        mp,
        type,
        foot,
        mg: M.mg.slice(),
        eq,
        why: M.why,
        al: M.al || [],
        where: LIB_WHERE.filter((w) => where.has(w)),
        sessions,
        mds: Object.values(mdsOf[mv] || {}),
        jump,
        adultOnly,
        mine: here.length > 0,
        tracks: [...new Set(os.map((o) => o.track))],
        sp: r0.sp || null,
        cat: r0.cat || (M.ql === "core" ? "core" : "hinge"),
      };
    });
    return (libCache[ck] = out);
  }
  // Search (spec 08 §7.2): words AND-ed over name, aliases and tags; name prefix > name > alias > tag.
  const libNorm = (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  function libSearch(q, list) {
    list = list || libIndex();
    const words = libNorm(q).split(" ").filter(Boolean);
    if (!words.length) return list.slice();
    const scored = [];
    for (const e of list) {
      const nm = libNorm(e.name),
        al = e.al.map(libNorm).join(" | "),
        tags = libNorm(
          [QUAL[e.ql] ? QUAL[e.ql].n : "", e.type, ...e.mg.map((m) => MG[m]), ...(e.eq.length ? e.eq.map((x) => EQ[x]) : ["no equipment"]), ...e.mp.map((n) => "P" + n + " " + MP[n].n), ...e.where].join(" "),
        );
      let score = 0,
        ok = true;
      for (const w of words) {
        const s = nm.startsWith(w) ? 4 : (" " + nm).includes(" " + w) ? 3 : nm.includes(w) ? 2.5 : al.includes(w) ? 2 : tags.includes(w) ? 1 : 0;
        if (!s) {
          ok = false;
          break;
        }
        score += s;
      }
      if (ok) scored.push([score, e]);
    }
    return scored.sort((a, b) => b[0] - a[0] || a[1].short.localeCompare(b[1].short)).map((x) => x[1]);
  }
  // Filters: OR within a group, AND across groups. f = { ql, mg, eq ("none" = no equipment), type, mp, where: [] , mine, wk }
  function libFilter(list, f) {
    f = f || {};
    const any = (vals, has) => !vals || !vals.length || vals.some(has);
    return list.filter(
      (e) =>
        any(f.ql, (v) => e.ql === v) &&
        any(f.mg, (v) => e.mg.includes(v)) &&
        any(f.eq, (v) => (v === "none" ? !e.eq.length : e.eq.includes(v))) &&
        any(f.type, (v) => e.type === v) &&
        any(f.mp, (v) => e.mp.includes(+v)) &&
        any(f.where, (v) => e.where.includes(v)) &&
        (!f.mine || e.mine) &&
        (!f.wk || e.sessions.some((s) => s.phase === "Phase 1" && s.week === +f.wk)),
    );
  }
  // Embed URL: the Demo autoplays muted, the Explainer waits for a tap; both jump to the demonstration.
  // A Demo with no start/end loops through YouTube (loop + playlist). A Demo with a loop window (s/e, spec 05 §7.8) asks for the
  // embed's message channel (enablejsapi) instead, and loopWindow() seeks back to the start at the end; Explainers never loop.
  // bare (Player Demo, spec 12 §5): no control bar, keyboard, YouTube fullscreen button or annotations.
  function ytSrc(demoId, auto, bare) {
    const d = DEMO_MAP[demoId] || {},
      y = ytId(d.u),
      cut = (d.s ? `&start=${d.s}` : "") + (d.e ? `&end=${d.e}` : ""),
      win = cut && !isExpl(demoId) ? `&enablejsapi=1${/^https?:/.test(location.origin) ? `&origin=${encodeURIComponent(location.origin)}` : ""}` : "";
    return `https://www.youtube-nocookie.com/embed/${y}?rel=0&playsinline=1&modestbranding=1${bare ? "&controls=0&disablekb=1&fs=0&iv_load_policy=3" : ""}${cut}${win}${auto ? `&autoplay=1&mute=1${cut ? "" : `&loop=1&playlist=${y}`}` : ""}`;
  }
  /* Loop window (spec 05 §7.8): no YouTube script is loaded (offline-first). A windowed Demo embed reports its state after a
     "listening" message; when it ends (at `end`, or the video's end) it is sent seekTo(start) + playVideo. If the embed never
     answers, the window plays once. */
  const YT_ORIGIN = /^https:\/\/(www\.)?youtube(-nocookie)?\.com$/;
  const ytCmd = (w, func, args) => w.postMessage(JSON.stringify({ event: "command", func, args: args || [], id: 1, channel: "widget" }), "https://www.youtube-nocookie.com");
  document.addEventListener(
    "load",
    (ev) => {
      const f = ev.target;
      if (!(f instanceof HTMLIFrameElement) || !/[?&]enablejsapi=1/.test(f.src)) return;
      const ping = () => f.isConnected && f.contentWindow && f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "https://www.youtube-nocookie.com");
      [0, 500, 1500, 3000].forEach((ms) => setTimeout(ping, ms));
    },
    true,
  );
  window.addEventListener("message", (ev) => {
    if (!YT_ORIGIN.test(ev.origin)) return;
    let d;
    try {
      d = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data;
    } catch (e) {
      return;
    }
    const st = d && (d.event === "onStateChange" ? d.info : d.event === "infoDelivery" && d.info ? d.info.playerState : null);
    if (st !== 0) return; // 0 = ended
    const f = [...document.querySelectorAll('iframe[src*="enablejsapi=1"]')].find((x) => x.contentWindow === ev.source);
    if (!f) return;
    ytCmd(ev.source, "seekTo", [+((/[?&]start=(\d+)/.exec(f.src) || [])[1] || 0), true]);
    ytCmd(ev.source, "playVideo");
  });
  // 11-char video id from watch?v=, youtu.be/ and shorts/ URLs
  const ytId = (url) => {
    const m =
      /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(
        String(url || ""),
      );
    return m ? m[1] : "";
  };
  // Modify rows (spec 07 §2): "Modify · Youth: Instead of …"
  const modsHTML = (i, cls) => i.mods.map((m) => `<p class="${cls}"><b>Modify · ${esc(m.why)}</b>${esc(m.t)}</p>`).join("");
  const tempoOf = (i) => (i.e.bwd ? i.e.bwd.tl : TEMPO[i.e.tp] || i.e.tp);

  /* ---------- athlete profile actions ---------- */
  function updateMeta() {
    document.title = P.name ? P.name + "’s Dunk Plan" : "Dunk Plan";
    const m = $("#appTitle");
    if (m) m.setAttribute("content", P.name ? P.name + " Dunk" : "Dunk Plan");
  }
  function mergeHeights(a, b) {
    const m = {};
    (a || []).concat(b || []).forEach((x) => {
      m[x.d] = x;
    });
    return Object.values(m).sort((x, y) => (x.d < y.d ? -1 : 1));
  }
  function applyProfile(nm, tr, wk, pr, ev) {
    P.name = nm;
    P.track = tr;
    lsSet("dunk_athlete_name", nm);
    lsSet("dunk_track", tr);
    S = load();
    if (!S.started) {
      S.started = true;
      S.weekStart = wk;
    }
    if (pr === "adult" || pr === "youth") S.settings.profile = pr;
    // Weekly games and practices picked at first open (spec 16 §5); null = not tapped.
    ["games", "practices"].forEach((k) => {
      if (ev && ev[k]) S.settings[k] = DAYS.filter((d) => ev[k].includes(d));
    });
    save();
    ui.view = "home";
    ui.focus = null;
    ui.day = null;
    ui.wel = null;
    closeSheet();
    updateMeta();
    render();
  }
  function setTrack(t) {
    if (t === P.track || (t !== "basic" && t !== "advanced")) return;
    save();
    const prev = S;
    P.track = t;
    lsSet("dunk_track", t);
    const ns = load();
    if (!ns.started) {
      ns.started = true;
      ns.phase = prev.phase;
      ns.week = prev.week;
      ns.weekStart = prev.weekStart;
      ns.settings = Object.assign({}, prev.settings);
    }
    ns.heights = mergeHeights(ns.heights, prev.heights);
    ["profile", "games", "gameDates", "noGame"].forEach((k) => (ns.settings[k] = prev.settings[k]));
    S = ns;
    save();
    ui.focus = null;
    ui.day = null;
    toast("Switched to " + TRACKS[t]);
    updateMeta();
    render(true);
  }
  function renameAthlete(raw) {
    const nm = cleanName(raw);
    if (!nm) {
      toast("Enter a name");
      return;
    }
    if (nm === P.name) {
      toast("Name unchanged");
      return;
    }
    save();
    const oldSlug = slugOf(P.name);
    let adopted = false;
    if (oldSlug !== slugOf(nm)) {
      ["advanced", "basic"].forEach((t) => {
        const ok = stateKey(P.name, t),
          nk = stateKey(nm, t),
          v = lsGet(ok);
        if (!v) return;
        if (lsGet(nk)) {
          adopted = true;
          return;
        }
        lsSet(nk, v);
        lsDel(ok);
      });
      if (oldSlug === "haydyn") lsDel(LEGACY_KEY);
    }
    P.name = nm;
    lsSet("dunk_athlete_name", nm);
    S = load();
    ui.focus = null;
    ui.day = null;
    toast(adopted ? "Switched to saved progress for " + nm : "Name saved");
    updateMeta();
    render(true);
  }
  function profileCard() {
    const tb = (t) =>
      `<button data-act="settrack" data-t="${t}" class="w-full rounded-xl border px-3 py-2 mb-2 font-semibold ${P.track === t ? "opt-on" : "bg-ink border-trim"}" style="text-align:left;min-height:48px"><div>${esc(TRACKS[t])}${P.track === t ? " " + ic("check", 14) : ""}</div><div class="text-xs font-normal ${P.track === t ? "text-bone2" : "text-ash"}">${TRACKSUB[t]}</div></button>`;
    return `<section class="rounded-2xl bg-glass border border-trim p-3 mb-3"><h2 class="font-bold mb-2">Athlete name &amp; gear track</h2><div class="flex gap-2"><input id="setName" type="text" maxlength="20" autocomplete="off" autocapitalize="words" value="${esc(P.name)}" placeholder="First name" class="min-w-0 flex-1 rounded-xl bg-ink border border-trim px-3 font-semibold" style="height:48px"><button data-act="rename" class="rounded-xl bg-glass2 border border-trim font-bold px-4">Save</button></div><div class="mt-3">${tb("basic")}${tb("advanced")}</div><p class="text-xs text-ash">Renaming keeps your progress. Each gear track saves its own sets, weights and pain scores.</p></section>`;
  }

  /* ---------- program model ---------- */
  const activeData = () => (P.track === "basic" ? DATA_BASIC : DATA);
  const BYKEY = { advanced: {}, basic: {} };
  DATA.sessions.forEach((s) => (BYKEY.advanced[s.key] = s));
  DATA_BASIC.sessions.forEach((s) => (BYKEY.basic[s.key] = s));
  // The session under this profile's own title and sub-line: adults test on another day (spec 17 §4). Same object each time.
  const LOCAL = new Map();
  const localDef = (d) => {
    const o = d && d.pf && d.pf[prof()];
    if (!o || !o.title) return d;
    if (!LOCAL.has(d)) LOCAL.set(d, Object.assign({}, d, { title: o.title, sub: o.sub }));
    return LOCAL.get(d);
  };
  const defOf = (sid) => {
    const m = /^P2-W\d+-(.+)$/.exec(sid);
    if (m && m[1] === "Holds") return HOLDS;
    return localDef(BYKEY[P.track][m ? "P2-" + m[1] : sid]);
  };
  // Season week of a Phase 2 runtime id (P2-W<n>-…), else 0.
  const seasonWk = (sid) => {
    const m = /^P2-W(\d+)-/.exec(sid || "");
    return m ? +m[1] : 0;
  };
  const isP2 = (sid) => seasonWk(sid) > 0;
  const holdsSid = (w) => "P2-W" + w + "-Holds";
  const sidOf = (s, w) => (s.phase === "Phase 1" ? s.key : s.key.replace("P2-", "P2-W" + w + "-"));
  function weekSessions(phase, week) {
    if (phase === "Phase 1") {
      if (week < 1 || week > 8) return [];
      return activeData()
        .sessions.filter((s) => s.phase === "Phase 1" && s.week === week)
        .map((s) => ({ sid: s.key, def: localDef(s), week, phase }));
    }
    return activeData()
      .sessions.filter((s) => s.phase === "Phase 2")
      .map((s) => ({ sid: sidOf(s, week), def: s, week, phase }));
  }
  function offFrom(it, rel, o) {
    let d = it.def.day,
      n = 0;
    if (o) {
      const p = String(o).split("+");
      d = p[0];
      n = p[1] ? 7 : 0;
    }
    return rel * 7 + Math.max(0, DAYS.indexOf(d)) + n;
  }
  const curItems = () =>
    weekSessions(S.phase, S.week).map((it) =>
      Object.assign({}, it, { off: offFrom(it, 0, S.overrides[it.sid]) }),
    );
  const dateOfOff = (off) => addDays(S.weekStart, off);
  const sessTitle = (it) =>
    it.phase === "Phase 1"
      ? it.def.block + " · Week " + it.week
      : it.def.title + " · Week " + it.week;
  const weekLabel = () =>
    S.phase === "Phase 1"
      ? "Phase 1 · Week " + S.week + " of 8"
      : "Phase 2 In-Season · Week " + S.week;
  /* ---------- Dynamic Scheduling Engine (spec 02 §6.10) ----------
     Sessions are an ordered queue; weekdays are only suggestions. Games set each day's allowance
     (the most restrictive rule wins). placeSessions() gives every unfinished session a date and a
     load ceiling: earliest legal day = max(today, previous session + 2 days, its slot day), never a
     game day; then the first day up to 2 later that meets the session's ideal class, else the
     highest allowance there. Two sessions of one program week swap when the reverse order fits
     better. Rolling 7 days: games + MOD/FULL sessions <= 4, else the session drops to PRIMER.
     A pin (manual move) keeps its day and is only scaled + flagged. Nothing is stored but the game
     settings and S.ran (the ceiling a session was started at, so it never rescales half-way up). */
  const DENSITY_MAX = 4;
  const rk = (c) => (LC_RANK[c] != null ? LC_RANK[c] : LC_RANK.FULL);
  const RANKS = ["NONE", "ISO", "PRIMER", "MOD", "FULL"];
  const dayName = (s) => DAYS[(parse(s).getDay() + 6) % 7];
  const maxD = (...a) => a.filter(Boolean).sort().pop();
  // Games and practices share one shape: weekly days + one-off dates − byes (spec 04 §4.1).
  const EVK = {
    game: ["games", "gameDates", "noGame"],
    practice: ["practices", "practiceDates", "noPractice"],
  };
  function isEv(kind, s) {
    const st = S.settings,
      k = EVK[kind];
    if (st[k[1]].includes(s)) return true;
    if (st[k[2]].includes(s)) return false;
    return st[k[0]].includes(dayName(s));
  }
  const isGame = (s) => isEv("game", s);
  const isPractice = (s) => isEv("practice", s);
  // Flip one date: drop a one-off, mark a weekly day as a bye, or add a one-off.
  // One-offs and byes older than 2 weeks are pruned.
  function toggleEv(kind, dt) {
    const st = S.settings,
      k = EVK[kind],
      wk = st[k[0]].includes(dayName(dt)),
      old = addDays(today(), -14),
      keep = (a) => a.filter((x) => x !== dt && x >= old);
    const on = isEv(kind, dt);
    st[k[1]] = keep(st[k[1]]);
    st[k[2]] = keep(st[k[2]]);
    if (on && wk) st[k[2]].push(dt);
    if (!on && !wk) st[k[1]].push(dt);
    st[k[1]].sort();
    st[k[2]].sort();
  }
  const toggleGame = (dt) => toggleEv("game", dt);
  const togglePractice = (dt) => toggleEv("practice", dt);
  // In-season defaults (spec 04 §7.1), seeded once on entering Phase 2 if the athlete set none.
  function seedSeason() {
    const st = S.settings;
    if (st.p2Init) return;
    st.p2Init = true;
    if (!st.games.length && !st.gameDates.length) st.games = P2_DEFAULTS.games.slice();
    if (!st.practices.length && !st.practiceDates.length) st.practices = P2_DEFAULTS.practices.slice();
  }
  function gameSet(a, b) {
    const out = [];
    for (let s = a; s <= b; s = addDays(s, 1)) if (isGame(s)) out.push(s);
    return out;
  }
  // The day's load ceiling and the rule that set it (spec 02 §6.10 B + spec 04 §4.1, §5):
  // every rule that applies is checked and the most restrictive wins (earliest listed on ties).
  function allowance(s) {
    const g = (n) => isGame(addDays(s, n)),
      r = [];
    if (g(0)) r.push(["NONE", "Game day", "G"]);
    if (g(-1)) r.push(["ISO", "Day after a game", "G+1"]);
    if (isPractice(s)) r.push(["PRIMER", "Practice day · pre-practice only", "P"]);
    if (g(1)) r.push(["PRIMER", "Game tomorrow", "G-1"]);
    if (g(2)) r.push(["MOD", "Game in 2 days", "G-2"]);
    if (isPractice(addDays(s, -1))) r.push(["MOD", "Day after practice", "P+1"]);
    // Adults: two games in 2 days → the G+2 day caps at MOD too (G+1 is already ISO).
    if (prof() === "adult" && g(-2) && g(-3)) r.push(["MOD", "2 games back to back", "GG+2"]);
    let best = ["FULL", "", ""];
    r.forEach((x) => {
      if (LC_RANK[x[0]] < LC_RANK[best[0]]) best = x;
    });
    return { lc: best[0], why: best[1], rule: best[2] };
  }
  // The class a session aims for: a test day is FULL, else IDEAL by title (data.js), else MOD.
  function idealOf(sid) {
    const d = defOf(sid);
    if (!d) return "MOD";
    if (d.ex.some((ex) => withProfile(ex).test || withProfile(ex).max)) return "FULL";
    return IDEAL[d.title] || "MOD";
  }
  // Ceiling a finished session ran at (sessions done before the engine ran at FULL).
  const ranOf = (sid) => (S.ran[sid] && S.ran[sid].c) || "FULL";
  const doneHard = () =>
    Object.keys(S.done)
      .filter((sid) => Math.min(rk(ranOf(sid)), rk(idealOf(sid))) >= LC_RANK.MOD)
      .map((sid) => S.done[sid]);
  // Hard days (games + MOD/FULL sessions) in the busiest rolling 7-day window that contains s.
  function weekDensity(s, hard) {
    hard = hard || doneHard();
    let worst = 0;
    for (let k = 0; k < 7; k++) {
      const a = addDays(s, -k),
        b = addDays(a, 6),
        n = gameSet(a, b).length + hard.filter((h) => h >= a && h <= b).length;
      if (n > worst) worst = n;
    }
    return worst;
  }
  // Ceiling for a session of ideal rank iR on day d: allowance, then the density cap.
  function capAt(d, iR, hard) {
    const a = allowance(d);
    let c = rk(a.lc),
      why = a.why;
    if (Math.min(c, iR) >= LC_RANK.MOD && weekDensity(d, hard) + 1 > DENSITY_MAX) {
      c = Math.min(c, LC_RANK.PRIMER);
      why = "Busy week";
    }
    return { c, why };
  }
  // Best day from `floor`: skip game days and days within 2 of a pinned session, then look 2 days on.
  function choose(it, floor, hard, pins) {
    const ok = (d) => allowance(d).lc !== "NONE" && !pins.some((p) => Math.abs(diffDays(p, d)) < 2);
    let e = floor;
    for (let g = 0; g < 60 && !ok(e); g++) e = addDays(e, 1);
    const iR = rk(it.ideal);
    let best = null;
    for (let k = 0; k <= 2; k++) {
      const d = addDays(e, k);
      if (!ok(d)) continue;
      const c = capAt(d, iR, hard);
      if (c.c >= iR) {
        best = { d, c: c.c, why: c.why };
        break;
      }
      if (!best || c.c > best.c) best = { d, c: c.c, why: c.why };
    }
    if (!best) best = { d: e, c: rk(allowance(e).lc), why: allowance(e).why };
    best.fit = best.c >= iR;
    return best;
  }
  const isHard = (p, it) => Math.min(p.c, rk(it.ideal)) >= LC_RANK.MOD;
  /* ---------- In-season placement (spec 04 §4.2) ---------- */
  const HARD_MAX = 5;
  const busyDay = (d) => isGame(d) || isPractice(d);
  // Hard days (games + practices + MOD/FULL sessions) in the busiest rolling 7 days containing s.
  function hardDays(s, hard) {
    hard = hard || doneHard();
    let worst = 0;
    for (let k = 0; k < 7; k++) {
      const a = addDays(s, -k),
        b = addDays(a, 6);
      let n = hard.filter((h) => h >= a && h <= b && !busyDay(h)).length;
      for (let d = a; d <= b; d = addDays(d, 1)) if (busyDay(d)) n++;
      if (n > worst) worst = n;
    }
    return worst;
  }
  // The week's guaranteed empty day: the day after a game if free, else the preferred rest day,
  // else the last free day. null = no free day at all.
  function restDayOf(mon) {
    const free = Array.from({ length: 7 }, (_, k) => addDays(mon, k)).filter((d) => !busyDay(d));
    if (!free.length) return null;
    return (
      free.find((d) => isGame(addDays(d, -1))) ||
      free.find((d) => dayName(d) === P2_DEFAULTS.rest) ||
      free[free.length - 1]
    );
  }
  // Micro B preference: 3 = last practice before the next game, 2 = G−1, 1 = any PRIMER+ day.
  function bTier(d) {
    if (rk(allowance(d).lc) < LC_RANK.PRIMER) return 0;
    if (isPractice(d))
      for (let k = 1; k <= 7; k++) {
        const x = addDays(d, k);
        if (isGame(x)) return 3;
        if (isPractice(x)) break;
      }
    return isGame(addDays(d, 1)) ? 2 : 1;
  }
  // Place one season week: Micro A on the highest-allowance day (earliest on ties), Micro B on the
  // best pre-practice / G−1 day, ≥ 2 days apart, never on the rest day or a game day, never before
  // o.from, never within 2 days of o.avoid. o.fixed {A, B} = days already taken (done or pinned).
  // Returns {A, B, capA, capB, whyA, whyB, ruleA, ruleB, rest, holds}.
  const lexGt = (a, b) => {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i];
    return false;
  };
  function placeWeekP2(mon, o) {
    o = o || {};
    const fx = o.fixed || {},
      from = maxD(o.from, mon),
      rest = restDayOf(mon),
      hard = o.hard || doneHard(),
      avoid = o.avoid || [],
      days = Array.from({ length: 7 }, (_, k) => addDays(mon, k)),
      ok = (d) =>
        d >= from &&
        d !== rest &&
        allowance(d).lc !== "NONE" &&
        !avoid.some((p) => Math.abs(diffDays(p, d)) < 2);
    // Micro A never goes on a practice day (only a pre-practice primer fits there) or below PRIMER.
    const okA = (d) => ok(d) && !isPractice(d) && rk(allowance(d).lc) >= LC_RANK.PRIMER,
      candA = fx.A ? [fx.A] : o.needA === false ? [null] : days.filter(okA).concat([null]),
      candB = fx.B
        ? [fx.B]
        : o.needB === false
          ? [null]
          : days.filter((d) => ok(d) && bTier(d) > 0).concat([null]);
    let best = null;
    candA.forEach((A) =>
      candB.forEach((B) => {
        if (A && B && Math.abs(diffDays(A, B)) < 2) return;
        const sc = [
          (A ? 1 : 0) + (B ? 1 : 0),
          A ? rk(allowance(A).lc) : 0,
          B ? bTier(B) : 0,
          A ? -days.indexOf(A) : 0,
          B ? days.indexOf(B) : 0,
        ];
        if (!best || lexGt(sc, best.sc)) best = { A, B, sc };
      }),
    );
    // No day for Micro A = a full week: holds only (spec 04 §4.2 step 5), Micro B included.
    const roomA = (d) => d !== rest && !isPractice(d) && rk(allowance(d).lc) >= LC_RANK.PRIMER,
      holds = !fx.A && o.needA !== false && !days.some(roomA);
    const out = holds ? { A: null, B: null, rest, holds } : { A: best.A, B: best.B, rest, holds };
    ["A", "B"].forEach((k) => {
      const d = out[k];
      if (!d) return;
      const a = allowance(d);
      out["cap" + k] = a.lc;
      out["why" + k] = a.why;
      out["rule" + k] = a.rule;
    });
    // Hard-day cap: a MOD/FULL Micro A that would make the 6th hard day drops to PRIMER.
    if (out.A && !fx.A && rk(out.capA) >= LC_RANK.MOD && hardDays(out.A, hard) + 1 > HARD_MAX) {
      out.capA = "PRIMER";
      out.whyA = "Busy week (" + HARD_MAX + " hard days)";
      out.ruleA = "CAP";
    }
    return out;
  }
  // items: unfinished sessions in program order {sid, phase, week, base, pin, ideal, n}.
  function placeSessions(items, t) {
    const dd = Object.keys(S.done)
        .filter((k) => !/-Holds$/.test(k))
        .map((k) => S.done[k])
        .sort(),
      last = dd.length ? dd[dd.length - 1] : null,
      floor0 = maxD(t, last && addDays(last, 2)),
      hard = doneHard(),
      out = [];
    // Pins win: they keep their day (never before today / 2 days after the last session).
    const pins = items
      .filter((it) => it.pin)
      .map((it) => {
        const d = maxD(it.base, floor0),
          a = allowance(d),
          c = rk(a.lc);
        if (Math.min(c, rk(it.ideal)) >= LC_RANK.MOD) hard.push(d);
        return Object.assign({}, it, { eff: d, c, why: a.why, rule: a.rule, fit: c >= rk(it.ideal) });
      });
    const pinDates = pins.map((p) => p.eff),
      rest = items.filter((it) => !it.pin),
      slots = rest.map((it) => it.base);
    let prev = last,
      k = 0;
    const at = (it, slot, p, h) => choose(it, maxD(t, p && addDays(p, 2), slot), h, pinDates);
    // Place x then y from slot k; score = [ideal fits, ceiling sum].
    const sim = (x, y) => {
      const px = at(x, slots[k], prev, hard),
        py = at(y, slots[k + 1], px.d, isHard(px, x) ? hard.concat(px.d) : hard);
      return { px, s: [+px.fit + +py.fit, px.c + py.c] };
    };
    const p2key = (it) => (/Micro_A$/.test(it.sid) ? "A" : "B");
    while (rest.length) {
      if (rest[0].phase === "Phase 2") {
        // In season: the whole program week is placed together (spec 04 §4.2).
        const w = rest[0].week,
          grp = rest.filter((x) => x.phase === "Phase 2" && x.week === w),
          mon = mondayOf(rest[0].base),
          fixed = {},
          need = {};
        weekSessions("Phase 2", w).forEach((x) => {
          const k = p2key(x),
            pin = pins.find((p) => p.sid === x.sid);
          if (S.done[x.sid]) fixed[k] = S.done[x.sid];
          else if (pin) fixed[k] = pin.eff;
          need[k] = grp.some((g) => g.sid === x.sid);
        });
        const used = out.map((x) => x.eff).concat(pinDates.filter((d) => d !== fixed.A && d !== fixed.B));
        const pw = placeWeekP2(mon, {
          from: maxD(t, prev && addDays(prev, 2)),
          fixed: { A: need.A ? null : fixed.A, B: need.B ? null : fixed.B },
          needA: need.A,
          needB: need.B,
          hard,
          avoid: used,
        });
        grp.forEach((it) => {
          const key = p2key(it);
          rest.splice(rest.indexOf(it), 1);
          let r;
          if (pw[key]) {
            const c = rk(pw["cap" + key]);
            r = { d: pw[key], c, why: pw["why" + key], rule: pw["rule" + key], fit: c >= rk(it.ideal) };
          } else if (pw.holds) {
            // Full week: no day for the session. It waits on the week's last day; Home offers Holds.
            const d = maxD(addDays(mon, 6), t);
            r = { d, c: LC_RANK.ISO, why: "Full week: holds only", rule: "FULL-WEEK", fit: false, holds: true };
          } else {
            const ch = at(it, it.base, prev, hard);
            r = Object.assign(ch, { rule: allowance(ch.d).rule });
          }
          if (isHard(r, it)) hard.push(r.d);
          out.push(Object.assign({}, it, { eff: r.d, c: r.c, why: r.why, rule: r.rule, fit: r.fit, holds: !!r.holds, rest: pw.rest }));
          if (!prev || r.d > prev) prev = r.d;
          k++;
        });
        continue;
      }
      let a = rest[0],
        pa;
      const b = rest[1];
      if (b && b.phase === a.phase && b.week === a.week) {
        const ab = sim(a, b),
          ba = sim(b, a),
          better = ba.s[0] > ab.s[0] || (ba.s[0] === ab.s[0] && ba.s[1] > ab.s[1]);
        if (better) a = b;
        pa = better ? ba.px : ab.px;
      } else pa = at(a, slots[k], prev, hard);
      rest.splice(rest.indexOf(a), 1);
      if (isHard(pa, a)) hard.push(pa.d);
      out.push(Object.assign({}, a, { eff: pa.d, c: pa.c, why: pa.why, fit: pa.fit }));
      prev = pa.d;
      k++;
    }
    const all = out.concat(pins).map((r) => {
      const others = dd.concat(out.concat(pins).filter((x) => x !== r).map((x) => x.eff));
      return Object.assign(r, {
        cap: RANKS[r.c],
        why: r.fit ? "" : r.why,
        low: !!r.pin && !r.fit,
        warn: !!r.pin && others.some((x) => Math.abs(diffDays(x, r.eff)) < 2),
        off: diffDays(S.weekStart, r.eff),
      });
    });
    return all.sort((x, y) => (x.eff < y.eff ? -1 : x.eff > y.eff ? 1 : x.n - y.n));
  }
  function queue() {
    const out = [],
      add = (ph, w, rel) =>
        weekSessions(ph, w).forEach((it) => out.push(Object.assign({}, it, { rel })));
    if (S.phase === "Phase 1") {
      for (let w = S.week; w <= 8; w++) add("Phase 1", w, w - S.week);
      for (let w = 1; w <= 2; w++) add("Phase 2", w, 8 - S.week + w);
    } else for (let w = S.week; w <= S.week + 2; w++) add("Phase 2", w, w - S.week);
    return out.filter((it) => !S.done[it.sid]);
  }
  let planMemo = { key: "", val: [] };
  function rollPlan(t) {
    t = t || today();
    const st = S.settings,
      key =
        t +
        P.track +
        JSON.stringify([S.done, S.overrides, S.ran, st, S.weekStart, S.week, S.phase, S.tests.length]);
    if (planMemo.key !== key) {
      const items = queue().map((it, n) =>
        Object.assign(it, {
          n,
          pin: !!S.overrides[it.sid],
          base: addDays(S.weekStart, offFrom(it, it.rel, S.overrides[it.sid])),
          ideal: idealOf(it.sid),
        }),
      );
      planMemo = { key, val: placeSessions(items, t) };
    }
    return planMemo.val.map((x) => Object.assign({}, x));
  }
  const nextItem = () => rollPlan()[0] || null;
  // Every session runs in full on any day (spec 15 §3). A finished one keeps the ceiling it was logged at.
  const ceilOf = (sid) => (S.done[sid] ? ranOf(sid) : /-Holds$/.test(sid) ? "ISO" : "FULL");
  // Remember the ceiling a session started at (first set logged); forget it if every set is undone.
  function stampRun(sid) {
    const any = Object.keys(S.sets[sid] || {}).some((o) => (S.sets[sid][o] || []).some(Boolean));
    if (!any) delete S.ran[sid];
    else if (!S.ran[sid]) S.ran[sid] = { c: ceilOf(sid), d: today() };
    if (S.ran[sid] && !S.ran[sid].mx) {
      const d = defOf(sid);
      if (d && d.ex.some((x) => { const i = exInfo(sid, x); return i.max && setsOf(sid, i.e).some(Boolean); }))
        S.ran[sid].mx = 1;
    }
    stampMeta(sid);
  }
  /* ---------- movement history (spec 13 §5.3–5.4) ---------- */
  // Freeze the movement + variant actually done at a row's first logged set; forget it if every set is undone.
  // Every row a session can log under: its own, plus a monthly check or carried test that ran in it.
  function rowsOf(sid) {
    const d = defOf(sid);
    if (!d) return [];
    let r = null;
    try {
      r = runDef(sid);
    } catch (e) {}
    const seen = new Set(d.ex.map((x) => String(x.o)));
    return d.ex.concat(((r && r.ex) || []).filter((x) => !seen.has(String(x.o))));
  }
  function stampMeta(sid) {
    rowsOf(sid).forEach((x) => {
      const k = bwKey(sid, x.o),
        any = (setsOf(sid, x) || []).some(Boolean);
      if (!any) delete S.logMeta[k];
      else if (!S.logMeta[k]) {
        const i = exInfo(sid, x);
        if (i.mv) S.logMeta[k] = { mv: i.mv, vr: i.vr, d: S.done[sid] || today() };
      }
    });
  }
  // Rows logged before logMeta existed (dev devices, old backups) are resolved once with the saved
  // profile, track, BW flags and season week, then frozen like any other (spec 13 §5.5).
  function backfillMeta() {
    Object.keys(S.sets).forEach((sid) => {
      if (Object.values(S.sets[sid] || {}).some((a) => (a || []).some(Boolean))) stampMeta(sid);
    });
  }
  const cntOf = (a) => (a || []).filter(Boolean).length;
  // Every logged row of one movement, newest first: {d, sid, o, vr, sets, kg, contacts}.
  function historyOf(mv) {
    backfillMeta();
    const out = [];
    Object.keys(S.logMeta).forEach((k) => {
      const m = S.logMeta[k];
      if (m.mv !== mv) return;
      const j = k.lastIndexOf(":"),
        sid = k.slice(0, j),
        o = k.slice(j + 1),
        sets = (S.sets[sid] || {})[o] || [],
        kg = ((S.kg[sid] || {})[o] || []).map((v) => parseFloat(v)).filter((v) => v > 0);
      const ex = rowsOf(sid).find((x) => String(x.o) === o),
        e1 = ex ? effEx(sid, ex, ranOf(sid)) || ex : null;
      out.push({ d: S.done[sid] || m.d, sid, o, vr: m.vr, sets: cntOf(sets), kg, contacts: e1 && e1.c > 0 ? sets.reduce((a, v) => a + (+v || 0), 0) : 0, u: e1 ? e1.u : "reps", t: e1 ? e1.t : "" });
    });
    return out.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  }
  // Best per variant: heaviest load, longest hold or best touch (Approach Jump), plus total contacts.
  function bestOf(mv) {
    const h = historyOf(mv),
      by = {};
    h.forEach((x) => {
      const b = (by[x.vr] = by[x.vr] || { vr: x.vr, kg: 0, sec: 0, contacts: 0, n: 0, last: "" });
      b.n++;
      b.contacts += x.contacts;
      if (x.kg.length) b.kg = Math.max(b.kg, ...x.kg);
      if (x.u === "sec") b.sec = Math.max(b.sec, parseInt(x.t, 10) || 0);
      if (!b.last || x.d > b.last) b.last = x.d;
    });
    if (mv === "approach") {
      const t = S.touches.map((x) => x.cm);
      if (t.length) (by.max = by.max || { vr: "max", kg: 0, sec: 0, contacts: 0, n: 0, last: "" }).cm = Math.max(...t);
    }
    return { rows: h.length, last: h.length ? h[0].d : "", vr: Object.values(by) };
  }
  // Session as run under a ceiling (§6.10 D): skipped moves drop out, minutes recomputed (warm-up kept).
  const workSec = (e) => {
    const n = parseInt(e.t, 10) || 0;
    return (e.u === "sec" ? n : n * 4) * (e.per ? 2 : 1);
  };
  const estSec = (e) => (e.s || 1) * (workSec(e) + (e.r || 0));
  // Warm-up minutes inside a session's minutes (spec 02 §6.10 scaling, spec 10 §6.4 groups).
  const WU = () => (prof() === "adult" ? 9 : 6);
  // Warm-up (spec 17 §2.2): Holds has none.
  const wuMins = (sid) => (/-Holds$/.test(sid) ? 0 : WU());
  const warmList = () => WARMUP.filter((x) => !x.adult || prof() === "adult");
  const warmOn = (sid) => (S.warm && S.warm.sid === sid && S.warm.d === today() ? S.warm : null);
  const warmDone = (sid) => {
    const w = warmOn(sid);
    return !!w && (!!w.ok || warmList().every((_, k) => w.on[k]));
  };
  function scaleSession(sid, def, ceil) {
    const run = def.ex.map((x) => [x, effEx(sid, x, ceil)]).filter((p) => p[1]),
      mins = withProfile(def).mins || def.mins,
      scaled = run.length < def.ex.length || run.some((p) => p[1].scaled);
    if (!scaled) return { ex: def.ex, mins, scaled, ceil };
    const wu = WU(),
      full = def.ex.reduce((a, x) => a + estSec(withProfile(x)), 0),
      now = run.reduce((a, p) => a + estSec(p[1]), 0);
    return {
      ex: run.map((p) => p[0]),
      mins: full ? Math.max(wu + 2, Math.round(wu + ((mins - wu) * now) / full)) : mins,
      scaled,
      ceil,
    };
  }
  // The session as it runs now: base exercises still on today's list, minutes, scale info.
  function runDef(sid) {
    const d0 = defOf(sid);
    if (!d0) return d0;
    const ceil = ceilOf(sid),
      ow = carryTest(sid, ceil);
    let d = ow ? Object.assign({}, d0, { ex: d0.ex.concat(ow.ex) }) : d0;
    if (monthlyOn(sid)) d = Object.assign({}, d, { ex: d.ex.map((x) => (x.o === "AJ" ? MONTHLY_EX : x)), monthly: true });
    const sc = scaleSession(sid, d, ceil);
    if (ow) {
      sc.mins += 8;
      sc.moved = ow.sid;
    }
    return Object.assign({}, d, { ex: sc.ex, mins: sc.mins, sc });
  }
  /* ---------- Monthly in-season check (spec 04 §3, §6.4.4) ---------- */
  // Due from season week 4 every 4 weeks (month m = floor(week / 4)) until one is logged for month m
  // or later; it replaces Micro A item 2.
  const monthOf = (w) => Math.floor(w / 4);
  function monthlyDue(sid) {
    const w = seasonWk(sid);
    if (!w || w < 4 || !/Micro_A$/.test(sid)) return false;
    if (S.tests.some((x) => x.kind === "monthly" && x.sid === sid)) return true;
    return !S.tests.some((x) => x.kind === "monthly" && monthOf(x.wk) >= monthOf(w));
  }
  const monthlyOn = (sid) => monthlyDue(sid) && (S.tests.some((x) => x.sid === sid) || !S.done[sid]);
  /* ---------- Jump-and-Reach test (spec 02 §3, §6.5.5, §6.10 E) ---------- */
  const DUNK_CM = 320;
  const testDrill = (sid) => {
    const d = defOf(sid);
    return d ? d.ex.map(withProfile).find((x) => x.test) || null : null;
  };
  const testOf = (sid) => S.tests.find((x) => x.sid === sid) || null;
  // The latest finished checkpoint session (Wk 1 / 4 / 8 test) whose test was never logged:
  // (older saves, or a profile switch). A later checkpoint supersedes it.
  function owedTest() {
    let last = null;
    for (const s of activeData().sessions)
      if (s.phase === "Phase 1" && S.done[s.key] && testDrill(s.key)) last = s.key;
    if (!last || testOf(last)) return null;
    const ex = testDrill(last);
    return { sid: last, wk: defOf(last).week, ex };
  }
  // The owed test rides along on the next session that runs on a FULL day (§6.10 E "Test moved").
  // A session that already has test sets keeps it, so a finished session reviews as it ran.
  function carryTest(sid, ceil) {
    const r = S.tests.find((x) => x.at === sid && x.sid !== sid);
    let src = r ? r.sid : null;
    if (!src) {
      const ow = owedTest();
      if (!ow || ow.sid === sid || testDrill(sid) || S.done[sid] || ceil !== "FULL") return null;
      src = ow.sid;
    }
    const ex = Object.assign({}, testDrill(src), { o: "TX", g: "T", ss: false });
    delete ex.pf;
    return { sid: src, ex };
  }
  // Validate and log a test. Returns an error string, or null when saved.
  function recordTest(sid, ex, v) {
    const n = (x) => Math.round(parseFloat(String(x).replace(",", ".")) * 10) / 10,
      reach = n(v.reach),
      st = n(v.standTouch),
      ap = n(v.appTouch);
    if ([reach, st, ap].some((x) => isNaN(x))) return "Fill in all three heights, in cm";
    if (!(reach >= 100 && reach <= 300)) return "Standing reach: 100–300 cm";
    if (!(st >= reach && st <= 400)) return "Standing touch must be above your reach";
    if (!(ap >= reach && ap <= 400)) return "Approach touch must be above your reach";
    // A test corrected in the same workout keeps its checkpoint and its date (spec 17 §8).
    const old = S.tests.find((x) => x.at === sid),
      src = old ? old.sid : ex.o === "TX" ? (owedTest() || {}).sid : sid;
    if (!src) return "No test due";
    S.tests = S.tests.filter((x) => x.sid !== src);
    const rec = { d: old ? old.d : today(), reach, standTouch: st, appTouch: ap, wk: seasonWk(src) || defOf(src).week, sid: src, at: sid };
    if (ex.monthly) rec.kind = "monthly";
    S.tests.push(rec);
    S.sets[sid] = S.sets[sid] || {};
    S.sets[sid][ex.o] = Array.from({ length: ex.s || 1 }, () => Math.max(1, ex.c || 1));
    return null;
  }
  const r1 = (x) => Math.round(x * 10) / 10;
  function jumpSummary() {
    if (!S.tests.length && !S.touches.length) return null;
    const ts = S.tests.slice().sort((a, b) => (a.d < b.d ? -1 : 1)),
      last = ts[ts.length - 1] || null,
      best = bestTouch(),
      byWk = (w) => ts.filter((x) => x.wk === w && !x.kind).pop() || null;
    // Δ standing / approach jump of the latest test against the Wk 1 and Wk 4 tests (spec 03 §3)
    const delta = (w) => {
      const b = byWk(w);
      return b && last && b !== last
        ? { wk: w, stand: r1(last.standTouch - last.reach - (b.standTouch - b.reach)), app: r1(last.appTouch - last.reach - (b.appTouch - b.reach)) }
        : null;
    };
    return {
      last,
      best,
      first: ts[0] || null,
      standJump: last ? r1(last.standTouch - last.reach) : null,
      appJump: last ? r1(last.appTouch - last.reach) : null,
      gap: r1(DUNK_CM - best),
      gained: ts[0] ? r1(best - ts[0].appTouch) : 0,
      deltas: [delta(1), delta(4)].filter(Boolean),
      touches: S.touches.length,
    };
  }

  function advanceTo(ph, wk) {
    if (ph === "Phase 2") seedSeason();
    S.phase = ph;
    S.week = wk;
    S.weekStart = mondayOf(today());
    save();
  }
  // Once a calendar week is over: move to the next program week if it was finished, else just
  // re-anchor the same week to this Monday so late sessions roll forward.
  function syncWeek() {
    const t = today();
    if (!S.started || t < addDays(S.weekStart, 7)) return;
    if (weekSessions(S.phase, S.week).every((i) => S.done[i.sid]) || holdsWeek(S.week)) {
      if (S.phase === "Phase 1" && S.week >= 8) {
        S.phase = "Phase 2";
        S.week = 1;
        seedSeason();
      } else S.week++;
    }
    S.weekStart = mondayOf(t);
    save();
  }
  // The current season week had no room at all (spec 04 §4.2 step 5): it counts as done once over.
  const holdsWeek = (w) =>
    S.phase === "Phase 2" && placeWeekP2(S.weekStart, { from: S.weekStart }).holds && w === S.week;
  // Season started before Phase 1 ended: jump to in-season week 1, keeping earned speed stages.
  function switchToSeason() {
    S.phase = "Phase 2";
    S.week = 1;
    S.weekStart = mondayOf(today());
    seedSeason();
  }
  function finishInfo() {
    if (S.phase === "Phase 2") return { p2: true };
    const rem = rollPlan().filter((x) => x.phase === "Phase 1");
    if (!rem.length) {
      let d = "";
      for (let w = 1; w <= 8; w++)
        weekSessions("Phase 1", w).forEach((i) => {
          if (S.done[i.sid] && S.done[i.sid] > d) d = S.done[i.sid];
        });
      return { complete: true, date: d };
    }
    const date = rem[rem.length - 1].eff;
    return { date, left: rem.length, weeks: Math.max(1, Math.ceil(diffDays(today(), date) / 7)) };
  }

  /* ---------- speed stage + progression tap (spec 02 §4.1, §6.5.3–4) ---------- */
  // Week cap from session data per profile; sessions without one (Block 2 / Phase 2 for now) don't cap.
  function stageCapOf(sid) {
    const d = defOf(sid),
      c = d && d.stageCap && d.stageCap[prof()];
    return c >= 1 && c <= 5 ? c : 5;
  }
  // A stage raised by this session's own tap applies from the next session.
  const speedStage = (sid) =>
    Math.min(
      S.stage.plant - (S.stage.up && S.stage.up.indexOf(sid + ":") === 0 ? 1 : 0),
      stageCapOf(sid),
    );
  const stageTxt = (n) => "Stage " + n + " · " + STAGES[n];
  // Why a clean tap would NOT raise the stage (null = it will): only the week's own top stage.
  function stageHold(sid) {
    return S.stage.plant >= stageCapOf(sid) ? stageTxt(stageCapOf(sid)) + " is this week's top" : null;
  }
  // Record the "all reps stuck clean?" answer. ✓ raises the stage once per session:exercise; ✗ after
  // that ✓ undoes the raise. Returns the toast text.
  function answerClean(sid, o, yes) {
    const key = bwKey(sid, o),
      was = S.clean[key];
    S.clean[key] = !!yes;
    if (!yes) {
      if (S.stage.up === key) {
        S.stage.plant = Math.max(1, S.stage.plant - 1);
        delete S.stage.up;
        return "Stage back to " + S.stage.plant + ". Repeat it next session.";
      }
      return "No problem. Same stage next session.";
    }
    if (was === true) return "Already logged";
    const why = stageHold(sid);
    if (why) return "Clean! " + why + ".";
    S.stage.plant++;
    S.stage.up = key;
    return "Moved up to " + stageTxt(S.stage.plant);
  }
  /* ---------- Max Touch weeks (spec 03 §6.2, spec 15 §3) ---------- */
  // Max sessions already run in the same program week (S.ran[sid].mx is stamped at a max set).
  function maxElsewhere(sid) {
    const d = defOf(sid);
    return weekSessions(d.phase, seasonWk(sid) || d.week).some((it) => it.sid !== sid && S.ran[it.sid] && S.ran[it.sid].mx);
  }
  // Why the program has the sub-max version here (null = max): Max Touch runs once a week, every 2nd week in season.
  function maxHold(sid) {
    if (isP2(sid) && !isMaxWeek(seasonWk(sid))) return "Max Touch is every 2nd week";
    return maxElsewhere(sid) ? "This week's max is done" : null;
  }
  // Max weeks in season (spec 04 §5): every 2nd week (2, 4, 6 …) for both profiles. A Max week whose
  // Micro A never got a FULL day (and logged no max / monthly check) moves the cycle on by one week.
  function isMaxWeek(w) {
    let next = 2;
    for (let k = 1; k < w; k++) {
      if (k !== next) continue;
      const r = S.ran["P2-W" + k + "-Micro_A"],
        got = (r && (r.mx || r.c === "FULL")) || S.tests.some((x) => x.kind === "monthly" && x.wk === k),
        past = S.phase === "Phase 2" && k < S.week;
      next = got || (!r && !past) ? k + 2 : k + 1;
    }
    return w === next;
  }
  // Best touch so far (tests + logged max touches), for the dunk gap and the aim line.
  const bestTouch = () =>
    Math.max(0, ...S.tests.map((x) => x.appTouch), ...S.touches.map((x) => x.cm)) || null;
  const isPlyo = (ex) => ex.c > 0;

  function exInfo(sid, ex0) {
    const ex1 = effEx(sid, ex0);
    let ex = ex1 || ex0;
    const plyo = isPlyo(ex),
      mh = ex.max && !ex.scaled && !ex.bwd ? maxHold(sid) : null,
      max = !!ex.max && !ex.scaled && !ex.bwd && !mh;
    if (max) ex = addMd(Object.assign({}, ex, ex.mx), ex, "Max week", ex.mx.md);
    const mvv = moveVr(ex.mv, ex.vr);
    return {
      mv: ex.mv,
      vr: ex.vr,
      vl: mvv ? mvv.l : "",
      e: ex,
      maxWhy: mh,
      skip: !ex1, // not in this session for this profile
      max,
      name: ex.n,
      label: todayLabel(ex), // the name on Today and in the workout (spec 17, F12)
      cue: ex.q,
      rest: ex.r,
      n: ex.s,
      tgt: String(ex.t),
      cps: plyo ? ex.c : 0,
      stage: ex.spd ? speedStage(sid) : 0,
      tap: ex.gate === "aj" && !ex.scaled && !ex.bwd,
      mods: ex.mds || [],
    };
  }
  function stats(sid, def) {
    let total = 0,
      done = 0,
      cPlan = 0,
      cDone = 0;
    const rec = S.sets[sid] || {};
    for (const ex of def.ex) {
      const i = exInfo(sid, ex);
      const arr = rec[ex.o] || [];
      for (let k = 0; k < i.n; k++) {
        total++;
        const v = arr[k] || 0;
        if (isPlyo(i.e)) {
          cPlan += i.cps;
          if (v) {
            done++;
            cDone += v;
          }
        } else if (v) done++;
      }
    }
    return { total, done, cPlan, cDone, pct: total ? done / total : 0 };
  }
  function autoDone(sid) {
    if (!defOf(sid)) return;
    stampRun(sid);
    const st = stats(sid, runDef(sid));
    if (st.total && st.done === st.total) {
      if (!S.done[sid]) S.done[sid] = today();
    } else delete S.done[sid];
  }
  /* display helpers */
  const shortN = (n) => String(n).replace(/\s*\([^)]*\)\s*$/, "");
  const perTxt = (ex) => (ex.per ? "/" + ex.per : "");
  const brief = (ex, i) => i.n + "×" + i.tgt + (ex.u === "sec" ? "s" : "") + perTxt(ex);
  const setsOf = (sid, ex) => (S.sets[sid] || {})[ex.o] || [];
  const kgKey = (ex) => ex.mv + ":" + ex.vr;

  /* ---------- Today model (spec 10 §6.1, §6.3–6.4) ---------- */
  // Movement type of one exercise row; shared with the Video Library's type (spec 08).
  function exType(ex) {
    if (ex.test) return "Test";
    if (ex.c > 0) return "Jump";
    if (ex.u === "sec") return "Hold";
    return "Strength";
  }
  // Today label (≤ 16 chars): the variant's short label, else the movement's, else the name (spec 13 §6).
  const todayLabel = (e) => {
    const M = MOVES[e.mv],
      v = M && M.vr[e.vr];
    return (v && v.s) || (M && M.s) || shortN(e.n);
  };
  const runRows = (sid, def) => def.ex.map((ex, j) => Object.assign(exInfo(sid, ex), { j })).filter((i) => !i.skip);
  // Gear chips: union of the Library's equipment over the run exercises, in workout order, track resolved.
  function gearList(sid, def, track) {
    def = def || runDef(sid);
    track = track || P.track;
    if (!def) return [];
    const seen = {},
      out = [];
    runRows(sid, def).forEach((i) => {
      const e = i.e,
        v = moveVr(e.mv, e.vr);
      if (!v || (e.bwd && !e.bwd.vr)) return; // a same-variant BW swap needs no gear
      const eq = eqOf(v.eq, track);
      eq.forEach((k) => {
        if (seen[k]) return;
        seen[k] = 1;
        let lab = EQ_SHORT[k] || EQ[k] || k;
        if ((k === "db" || k === "kb") && /\d/.test(String(e.l))) lab += " " + String(e.l).replace("-", "–") + " kg";
        out.push(lab);
      });
    });
    if (runRows(sid, def).some((i) => i.e.test)) out.unshift("Tape measure, chalk"); // spec 17 §2.3
    return capGear(out);
  }
  // Spec 10 §6.1: at most 4 gear chips. Past 4, drop the kg ranges and let the last items share one chip.
  function capGear(list) {
    if (list.length <= 4) return list;
    const short = list.map((x) => x.replace(/ [\d–-]+ kg$/, ""));
    return short.slice(0, 3).concat(short.slice(3).join(" + "));
  }
  // Movement groups (Jumps · Strength · Holds · Jump test) in order of first appearance; minutes add up to the
  // session minutes minus the warm-up (rounded, remainder to the largest group, never 0). js = each name's first row in def.ex.
  function todayGroups(sid, def) {
    def = def || runDef(sid);
    if (!def) return [];
    const by = {},
      order = [];
    runRows(sid, def).forEach((i) => {
      const ty = exType(i.e);
      if (!by[ty]) {
        by[ty] = { type: ty, label: TODAY_GROUP[ty], names: [], js: [], sec: 0, done: true };
        order.push(ty);
      }
      const g = by[ty],
        nm = todayLabel(i.e);
      if (g.names.indexOf(nm) < 0) {
        g.names.push(nm);
        g.js.push(i.j);
      }
      g.sec += estSec(i.e);
      if (setsOf(sid, i.e).slice(0, i.n).filter(Boolean).length < i.n) g.done = false;
    });
    const gs = order.map((k) => by[k]),
      tot = Math.max(gs.length, (def.mins || 0) - wuMins(sid)),
      sec = gs.reduce((a, g) => a + g.sec, 0) || 1;
    gs.forEach((g) => (g.mins = Math.max(1, Math.round((tot * g.sec) / sec))));
    if (gs.length) {
      const big = gs.reduce((a, g) => (g.mins > a.mins ? g : a), gs[0]);
      big.mins += tot - gs.reduce((a, g) => a + g.mins, 0);
    }
    return gs.map((g) => ({ type: g.type, label: g.label, names: g.names, js: g.js, mins: g.mins, done: g.done }));
  }
  // Context ribbon: where today sits in the Plan (Phase › Week › workout n of N).
  function ribbonModel(it) {
    if (!it) return null;
    const p2 = it.phase === "Phase 2",
      items = weekSessions(it.phase, it.week),
      k = items.findIndex((x) => x.sid === it.sid);
    return {
      eyebrow: p2 ? "PHASE 2 · IN-SEASON" : "PHASE 1 · PRE-SEASON",
      line: p2 ? "Season week " + it.week + " · " + (isMaxWeek(it.week) ? "Max week" : "Sub-max week") : "Week " + it.week + ": " + it.def.theme,
      dots: items.map((x) => (S.done[x.sid] ? "done" : x.sid === it.sid ? "today" : "todo")),
      count: "Workout " + (k < 0 ? 1 : k + 1) + " of " + items.length,
    };
  }

  /* ---------- progress helpers ---------- */
  function ordered() {
    const o = [];
    if (S.phase === "Phase 1") {
      for (let w = 1; w <= S.week; w++) o.push(...weekSessions("Phase 1", w));
    } else {
      for (let w = 1; w <= 8; w++) o.push(...weekSessions("Phase 1", w));
      for (let w = 1; w <= S.week; w++) o.push(...weekSessions("Phase 2", w));
    }
    return o;
  }
  function streak() {
    const o = ordered();
    let last = -1;
    o.forEach((it, i) => {
      if (S.done[it.sid]) last = i;
    });
    let n = 0;
    for (let i = last; i >= 0 && S.done[o[i].sid]; i--) n++;
    return n;
  }
  function totalContacts() {
    let n = 0;
    for (const sid in S.sets) {
      const d = defOf(sid);
      if (!d) continue;
      for (const ex0 of d.ex) {
        const ex = effEx(sid, ex0);
        if (!ex || !(ex.c > 0)) continue;
        (S.sets[sid][ex.o] || []).forEach((v) => {
          n += v || 0;
        });
      }
    }
    return n;
  }
  function phaseProgress() {
    if (S.phase === "Phase 1") {
      let d = 0;
      for (let w = 1; w <= 8; w++)
        weekSessions("Phase 1", w).forEach((i) => {
          if (S.done[i.sid]) d++;
        });
      return { done: d, total: 24, label: "Phase 1 · " + d + " of 24 sessions" };
    }
    let d = 0,
      t = 0;
    for (let w = 1; w <= S.week; w++)
      weekSessions("Phase 2", w).forEach((i) => {
        t++;
        if (S.done[i.sid]) d++;
      });
    return {
      done: d,
      total: t,
      label: "In-Season · Week " + S.week + " · " + d + " of " + t + " sessions",
    };
  }

  /* ---------- timer (hold + rest countdowns in the player, spec 05 §3.6) ----------
     The countdown only exists while something counts down: a hold (per side when the target is per side/leg,
     with a 5 s switch between) or the prescribed rest that starts by itself after a set. Wall-clock based,
     so a locked phone shows the right time when it wakes. */
  const RC = 2 * Math.PI * 70;
  const T = { end: 0, total: 0, mode: "rest", iv: null, ctx: null, flash: false, side: 0, tgt: 0, left: 0, tick: 0 };
  function unlockAudio() {
    try {
      T.ctx = T.ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (T.ctx.state === "suspended") T.ctx.resume();
    } catch (e) {}
  }
  function tone(at, hz, len) {
    const c = T.ctx;
    if (!c) return;
    const o = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime + at;
    o.type = "sine";
    o.frequency.value = hz;
    o.connect(g);
    g.connect(c.destination);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.45, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.start(t);
    o.stop(t + len + 0.02);
  }
  function beep() {
    [0, 0.28, 0.56].forEach((d, i) => tone(d, i === 2 ? 1175 : 880, 0.22));
    try {
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    } catch (e) {}
  }
  const tickBeep = () => tone(0, 660, 0.08);
  // mode: "hold" | "switch" | "rest". side: 1 or 2 for per-side holds (0 = one hold).
  function startTimer(secs, mode, side) {
    unlockAudio();
    T.mode = mode || "rest";
    T.total = secs;
    T.flash = false;
    T.left = 0;
    T.tick = 0;
    if (side !== undefined) T.side = side;
    T.end = Date.now() + secs * 1000;
    clearInterval(T.iv);
    T.iv = setInterval(tick, 250);
    tick();
  }
  function stopTimer() {
    clearInterval(T.iv);
    T.iv = null;
    T.end = 0;
    T.left = 0;
    T.side = 0;
    T.flash = false;
    drawTimer();
  }
  // Pause keeps the remaining time; resume restarts the countdown from it.
  function pauseTimer() {
    if (!T.end) return;
    T.left = Math.max(0, T.end - Date.now());
    T.end = 0;
    clearInterval(T.iv);
    T.iv = null;
  }
  function resumeTimer() {
    if (!T.left) return;
    T.end = Date.now() + T.left;
    T.left = 0;
    clearInterval(T.iv);
    T.iv = setInterval(tick, 250);
    tick();
  }
  const timerRun = () => (T.end || T.left ? T.mode : null); // a paused countdown still counts as running
  function tick() {
    if (T.end && Date.now() >= T.end) {
      const mode = T.mode;
      if (ui.view === "player") beep();
      T.end = 0;
      clearInterval(T.iv);
      T.iv = null;
      const inPl = ui.view === "player" && ui.pl && !ui.pl.fin && !ui.pl.paused;
      if (mode === "hold" && T.side === 1) startTimer(5, "switch");
      else if (mode === "switch") startTimer(T.tgt, "hold", 2);
      else {
        T.side = 0;
        if (inPl && mode === "hold") return completeSet();
      }
      const a = document.activeElement;
      if (inPl && a && a.tagName === "INPUT" && a.closest(".pl")) {
        // Someone is typing kg or a touch: take the strip away without redrawing the field.
        if ($("#tmr")) $("#tmr").remove();
        document.body.classList.remove("pl-rest");
      } else if (inPl) render(true);
      return;
    }
    if (T.end && T.mode === "rest") {
      const left = Math.ceil((T.end - Date.now()) / 1000);
      if (left >= 1 && left <= 3 && T.tick !== left) {
        T.tick = left;
        tickBeep();
      }
    }
    drawTimer();
  }
  // Timer strip of the Player (spec 12 §2.7): label, digits, a thin progress line.
  function drawTimer() {
    const el = $("#tmr");
    if (!el || !T.end) return;
    const ms = Math.max(0, T.end - Date.now()),
      left = Math.ceil(ms / 1000);
    $("#tmrBar").style.width = (100 * Math.min(1, ms / (T.total * 1000))).toFixed(1) + "%";
    el.classList.toggle("tmr-hold", T.mode !== "rest");
    $("#tmrTxt").textContent = Math.floor(left / 60) + ":" + pad(left % 60);
    $("#tmrSub").textContent =
      T.mode === "switch" ? "Switch sides" : T.mode === "hold" ? (T.side ? "Hold · side " + T.side : "Hold") : "Rest";
  }

  /* ---------- workout clock + screen wake lock (spec 05 §3.6.3–4) ----------
     S.clock = { sid, ms, at }: ms counted so far, at = when it last started (0 = stopped). */
  const clockMs = (sid) => {
    const c = S.clock;
    if (!c || (sid && c.sid !== sid)) return 0;
    return c.ms + (c.at ? Date.now() - c.at : 0);
  };
  const fmtDur = (ms) => {
    const s = Math.floor(ms / 1000),
      h = Math.floor(s / 3600);
    return (h ? h + ":" + pad(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ":" + pad(s % 60);
  };
  let clockIv = null;
  function clockStart(sid) {
    if (!S.clock || S.clock.sid !== sid) S.clock = { sid, ms: 0, at: 0 };
    if (!S.clock.at) S.clock.at = Date.now();
    save();
    clearInterval(clockIv);
    clockIv = setInterval(() => {
      const el = $("#plClock");
      if (el) el.textContent = fmtDur(clockMs());
    }, 1000);
  }
  function clockStop() {
    clearInterval(clockIv);
    clockIv = null;
    if (S.clock && S.clock.at) {
      S.clock.ms += Date.now() - S.clock.at;
      S.clock.at = 0;
      save();
    }
  }
  let WAKE = null;
  async function wakeOn() {
    try {
      if (!WAKE && navigator.wakeLock && document.visibilityState === "visible") {
        WAKE = await navigator.wakeLock.request("screen");
        WAKE.addEventListener("release", () => (WAKE = null));
      }
    } catch (e) {}
  }
  function wakeOff() {
    try {
      if (WAKE) WAKE.release();
    } catch (e) {}
    WAKE = null;
  }
  const playing = () => ui.view === "player" && ui.pl && !ui.pl.fin && !ui.pl.paused;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && playing()) wakeOn();
  });
  // Going on/offline swaps the Player's video slot between the embed and the offline card.
  ["online", "offline"].forEach((e) =>
    window.addEventListener(e, () => {
      if (ui.view === "player") render(true);
    }),
  );
  // Closing the app mid-workout banks the clock; coming back from the page cache restarts it.
  window.addEventListener("pagehide", () => {
    if (playing()) clockStop();
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && playing()) clockStart(ui.pl.sid);
  });

  /* ---------- small UI helpers ---------- */
  function hideToast() {
    const t = $("#toast");
    t.classList.add("opacity-0");
    t.classList.remove("toast-undo");
    t.textContent = "";
  }
  function toast(m, undo) {
    const t = $("#toast");
    t.textContent = m;
    t.classList.toggle("toast-undo", !!undo);
    if (undo) t.insertAdjacentHTML("beforeend", ` <button data-act="plundo" class="toast-btn">Undo</button>`);
    // In the Player the toast sits on the video's lower edge, clear of the set rows and the timer strip (spec 12 §4).
    const pv = ui.view === "player" && !(ui.pl && ui.pl.full) && $("#pv");
    t.style.top = pv ? Math.max(8, pv.getBoundingClientRect().bottom - 56) + "px" : "";
    t.style.bottom = pv ? "auto" : "calc(110px + env(safe-area-inset-bottom))";
    t.classList.remove("opacity-0");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => {
      t.classList.add("opacity-0");
      t.classList.remove("toast-undo");
    }, undo ? 5000 : 2200);
  }
  const chip = (t, c) =>
    `<span class="inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${c || "bg-glass2 text-bone2"}">${t}</span>`;
  const CATS = { squat: "S", hinge: "H", plyo: "P", jump: "J", iso: "I", core: "C" };
  // Sprite cell from img/sheet_<n>.jpeg (3x3) over a CSS letter badge that shows if the sheet is missing.
  const thumb = (e, big) => {
    const p = e.sp;
    return `<span class="ex-thumb-wrap${big ? " ex-thumb-lg" : ""}" data-cat="${esc(CATS[e.cat] || "?")}">${p ? `<span class="ex-sprite" data-s="${p.sheet}" style="--c:${p.col};--r:${p.row}"></span>` : ""}</span>`;
  };
  // Inline stroke icons (spec 05 §2.4): one map, no emoji anywhere in the UI.
  const ICONS = {
    absorb: '<path d="M7 4h10M7 20h10"/><path d="M8 7l8 2.5L8 12l8 2.5L8 17"/>',
    bounce: '<path d="M3 19c2.5-11 8.5-11 11 0"/><circle cx="18.5" cy="17" r="2.2"/>',
    engine: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    core: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    home: '<path d="M3 11l9-8 9 8v10H3z"/><path d="M9 21v-6h6v6"/>',
    road: '<path d="M8 3 4 21M16 3l4 18"/><path d="M12 4v3M12 11v3M12 18v3"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    play: '<path d="M8 5v14l11-7z"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    warn: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
    stop: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path d="M8 12h8"/>',
    game: '<circle cx="12" cy="12" r="5" fill="currentColor"/>',
    prac: '<circle cx="12" cy="12" r="5"/><path d="M12 7a5 5 0 0 0 0 10z" fill="currentColor"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    bag: '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18"/><path d="M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8"/>',
    rise: '<path d="M12 20V5M6 11l6-6 6 6"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    vid: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.2v5.6l4.8-2.8z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    rim: '<path d="M3 7h18M6 7l3 10h6l3-10"/>',
    today: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
  };
  const ic = (k, sz, cls) =>
    `<svg class="ic${cls ? " " + cls : ""}" width="${sz || 18}" height="${sz || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ""}</svg>`;
  const NAV = [
    ["home", "Today", "today"],
    ["program", "Plan", "road"],
    ["library", "Videos", "vid"],
    ["settings", "Me", "me"],
  ];
  function drawNav() {
    const cur = ui.view === "plan" || ui.view === "planweek" ? "program" : ui.view === "libent" ? "library" : ui.view;
    $("#nav").innerHTML = NAV.map(
      (n) =>
        `<button data-act="tab" data-v="${n[0]}" class="nav-b${cur === n[0] ? " nav-on" : ""}"${cur === n[0] ? ' aria-current="page"' : ""}>${ic(n[2], 22)}<span>${n[1]}</span></button>`,
    ).join("");
    $("#dock").style.display = ui.view === "player" ? "none" : "";
  }
  const h1 = (t, s) =>
    `<h1 class="h1">${t}</h1>${s ? `<p class="text-sm text-ash mb-3">${s}</p>` : '<div class="mb-3"></div>'}`;

  /* ---------- views ---------- */
  /* ---------- HOME ---------- */
  // A workout with sets logged today that isn't finished: it is today's workout wherever the plan had placed it.
  function startedToday() {
    const t = today();
    for (const sid of Object.keys(S.ran).filter((k) => S.ran[k].d === t && !S.done[k])) {
      const r = rollPlan().find((x) => x.sid === sid);
      if (r) return Object.assign(r, { eff: r.eff > t ? t : r.eff });
      const it = !/-Holds$/.test(sid) && itemOf(sid);
      if (it) return Object.assign({}, it, { eff: t, base: "" });
    }
    return null;
  }
  const homeSession = () => {
    if (!ui.focus) {
      const st = startedToday();
      if (st) return st;
    }
    if (ui.focus) {
      const r = rollPlan().find((x) => x.sid === ui.focus);
      if (r) return r;
      const c = curItems().find((x) => x.sid === ui.focus);
      if (c) return Object.assign({}, c, { eff: S.done[c.sid] || dateOfOff(c.off), base: "" });
      const o = itemOf(ui.focus); // out of order: any other week or phase (spec 15 §4)
      if (o) return Object.assign({}, o, { eff: S.done[o.sid] || today(), base: "" });
    }
    return nextItem();
  };
  /* ---------- TODAY (spec 10 §6) ---------- */
  const longDate = (d) => parse(d).toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "short" });
  const wkDay = (d) => parse(d).toLocaleDateString("en-AU", { weekday: "long" });
  // Which card Today shows (spec 10 §6.2).
  // Nothing logged yet and the first workout is on a later day (spec 16 §6).
  const firstLook = (it) => it.eff > today() && !Object.keys(S.done).length && !Object.values(S.sets).some((x) => Object.values(x || {}).some((a) => (a || []).some(Boolean)));
  function todayState(it) {
    if (!it) return "weekdone";
    if (ui.focus && ui.focus === it.sid && S.done[it.sid]) return "workout";
    if (it.holds && !S.done[it.sid]) return "holds";
    if (!ui.focus && (it.week !== S.week || it.phase !== S.phase) && curItems().every((x) => S.done[x.sid])) return "weekdone";
    const t = today();
    if (isGame(t) && !S.done[it.sid] && !(S.ran[it.sid] && S.ran[it.sid].d === t) && ui.focus !== it.sid) return "game";
    if (!S.done[it.sid] && it.eff > t && !(ui.focus && ui.focus === it.sid)) return firstLook(it) ? "first" : "rest";
    return "workout";
  }
  // The one context line on Today (spec 10 §6.5): a test day. Nothing on Today holds a workout back (spec 15).
  function todayLine(sid, def) {
    def = def || runDef(sid);
    if (!def || S.done[sid]) return null;
    return def.monthly || def.ex.some((ex) => ex.test) ? { kind: "test", text: "Test day · jump-and-reach" } : null;
  }
  function todayLineHTML(sid, def) {
    const l = todayLine(sid, def);
    return l ? `<div class="td-line td-${l.kind}">${esc(l.text)}</div>` : "";
  }
  function ribbonHTML(it) {
    const r = ribbonModel(it);
    if (!r) return "";
    return `<button data-act="tab" data-v="program" class="td-ribbon" aria-label="Open your plan"><span class="td-rb-b"><span class="td-rb-e">${esc(r.eyebrow)}</span><span class="td-rb-l">${esc(r.line)}</span></span><span class="td-cnt">${esc(r.count)}</span>${ic("next", 16)}</button>`;
  }
  // Youth never runs the adult jump test, so its gear line drops "(adult test)" items (spec 14 §5.7).
  const eqFor = (eq) => (prof() === "adult" ? eq : String(eq || "").split(" · ").filter((x) => !/adult test/.test(x)).join(" · "));
  const gearWords = (sid, def) => gearList(sid, def).map((x) => x.replace(/\s+[\d–.]+\s*kg$/, "")).join(" · ");
  // "Next workout" card for rest and game days.
  function nextCard(it, line) {
    const def = runDef(it.sid),
      g = gearWords(it.sid, def);
    return `<button data-act="open" data-sid="${it.sid}" class="td-next" aria-label="Open this workout"><span class="td-h">${esc(line)}</span><b class="td-next-t">${esc(def.title || sessTitle(it))}</b><span class="td-next-s">${esc([def.mins + " min", g].filter(Boolean).join(" · "))}</span></button>`;
  }
  // Hero banner (spec 18): the picture behind a screen's top rows and title. Decorative, so alt is empty.
  const banHTML = (img, cls, inner) => `<header class="ban ${cls}"><img class="ban-art" src="img/${img}.jpg" alt="" decoding="sync">${inner}</header>`;
  // Every Today page: date row and title on the banner, then the ribbon, then the rest. img: a rest day has its own picture.
  const todayPage = (top, hero, rib, body, img) => banHTML(img || "hero_today", "ban-td", top + `<div class="td-hero">${hero}</div>`) + rib + body;
  // The workout card: title, minutes, gear chips, movement groups, one button (spec 10 §6.1).
  // mode (spec 11 §5): "today" (default) · "done" (past stop) · "plan" (future or out-of-order stop).
  // top, rib: the date row and the ribbon, placed around the title (spec 18 §3.2).
  function workoutHTML(sid, def, note, links, back, mode, top, rib) {
    mode = mode || "today";
    const groups = todayGroups(sid, def),
      gear = gearList(sid, def),
      done = !!S.done[sid],
      started = stats(sid, def).done > 0,
      btn = done ? "REVIEW" : started ? "KEEP GOING" : "LET'S GO",
      eb = mode === "done" ? "Done" : mode === "plan" ? "" : "Today";
    let nx = "";
    if (done && mode === "today") {
      const n = rollPlan().find((x) => !S.done[x.sid] && x.sid !== sid);
      if (n) nx = `<button data-act="open" data-sid="${n.sid}" class="td-after td-after-b">Next: ${esc(runDef(n.sid).title || sessTitle(n))} · ${esc(wkDay(n.eff))}</button>`;
    }
    // Row 1 is the warm-up; the first open row carries the gold number (spec 17 §2.1).
    const wu = done || mode === "done" ? 0 : wuMins(sid),
      wuOk = !!wu && (started || warmDone(sid)),
      n0 = wu ? 2 : 1,
      onK = wu && !wuOk ? -1 : groups.findIndex((g) => !g.done),
      all = runRows(sid, def),
      dose = (j) => {
        const i = all.find((x) => x.j === j);
        return i ? ` <i class="td-ex-n">${esc(brief(i.e, i))}</i>` : "";
      },
      warm = wu ? `<li class="td-warm${wuOk ? " td-g-done" : ""}" data-act="begin" data-sid="${sid}" data-j="w"><span class="td-n${wuOk ? "" : " td-n-on"}">${wuOk ? ic("check", 16) : 1}</span><span class="td-gb"><b>Warm-up</b></span><span class="td-gm">${wu} min</span></li>` : "";
    const rows = warm + groups
      .map(
        (g, k) =>
          `<li class="${g.done ? "td-g-done" : ""}" data-act="begin" data-sid="${sid}" data-j="${g.js[0]}"><span class="td-n${k === onK ? " td-n-on" : ""}">${g.done ? ic("check", 16) : k + n0}</span><span class="td-gb"><b>${esc(g.label)}</b><span class="td-exs">${g.names.map((nm, x) => `<button data-act="begin" data-sid="${sid}" data-j="${g.js[x]}" class="td-ex">${esc(nm)}${dose(g.js[x])}</button>`).join("")}</span></span><span class="td-gm">${g.mins} min</span></li>`,
      )
      .join("");
    const any = note === "start any time", // short enough to sit beside the minutes
      sub = mode === "plan" && !any ? `<span class="td-plan-s">${esc(note || "")}</span>` : "",
      ft = `${mode === "plan" ? "" : note || ""}<button data-act="begin" data-sid="${sid}" class="cta">${btn}</button>${nx}${links ? `<div class="links">${links}</div>` : ""}`;
    const hero = `<div class="td-hero-h"><span class="td-eb">${eb}</span>${back || ""}</div><h1 class="td-title">${esc(def.title || "Workout")}</h1><span class="td-mins"><b>${def.mins} min</b>${mode === "today" && !done ? " · then you're done" : any ? " · " + note : ""}</span>${sub}`,
      body = `<div class="td-sec"><span class="td-h">You'll need</span><div class="td-gear">${(gear.length ? gear : ["No gear"]).map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</div></div><div class="td-sec"><ul aria-label="What you'll do" class="td-groups${groups.length > 3 ? " td-groups-4" : ""}">${rows}</ul></div><div class="td-foot">${ft}</div>`;
    return todayPage(top || "", hero, rib || "", body);
  }
  /* ---------- Day stepper (spec 11) ---------- */
  // The program item of any session id (Phase 1 key, Phase 2 runtime id, Holds).
  function itemOf(sid) {
    const w = seasonWk(sid);
    if (w) {
      if (/-Holds$/.test(sid)) return { sid, def: HOLDS, week: w, phase: "Phase 2", holds: true };
      return weekSessions("Phase 2", w).find((x) => x.sid === sid) || null;
    }
    const m = /^P1-W(\d+)-/.exec(sid);
    return m ? weekSessions("Phase 1", +m[1]).find((x) => x.sid === sid) || null : null;
  }
  // The session today's own card shows as its workout (not as a "next workout" card), else null.
  function todayShown() {
    const it = homeSession(),
      st = todayState(it);
    return st === "workout" || st === "first" ? it.sid : st === "holds" ? holdsSid(it.week) : null;
  }
  // Stops (spec 11 §4): finished workouts by date, today, then planned workouts (rollPlan order).
  function dayStops() {
    const t = today(),
      shown = todayShown(),
      order = {},
      past = [];
    ordered().forEach((x, k) => (order[x.sid] = k));
    Object.keys(S.done).forEach((sid) => {
      const d = S.done[sid];
      if (sid !== shown && typeof d === "string" && d <= t && defOf(sid)) past.push({ kind: "done", d, sid });
    });
    past.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : (order[a.sid] ?? 1e9) - (order[b.sid] ?? 1e9)));
    const fut = rollPlan()
      .filter((x) => x.eff >= t && x.sid !== shown && !(x.holds && /Micro_A$/.test(x.sid)))
      .map((x) => ({ kind: "plan", d: x.eff, sid: x.sid }));
    const stops = past.concat([{ kind: "today", d: t, sid: shown }], fut),
      o = ui.day && ui.day.sid;
    // A workout opened out of order (an earlier or far-off week) has no planned date: it sits right after today.
    if (o && o !== shown && !stops.some((x) => x.sid === o) && itemOf(o)) stops.splice(past.length + 1, 0, { kind: "plan", d: "", sid: o });
    return { stops, at: past.length };
  }
  // Index of the stop on screen; a stop that no longer exists falls back to today.
  function dayAt(ds) {
    ds = ds || dayStops();
    if (!ui.day) return ds.at;
    const k = ds.stops.findIndex((x) => x.kind !== "today" && x.sid === ui.day.sid);
    if (k < 0) ui.day = null;
    return k < 0 ? ds.at : k;
  }
  function stepDay(n) {
    const ds = dayStops(),
      k = Math.max(0, Math.min(ds.stops.length - 1, dayAt(ds) + n)),
      s = ds.stops[k];
    ui.day = s.kind === "today" ? null : { sid: s.sid, d: s.d };
  }
  // Open any workout as its own day, whatever its week or date (spec 15 §4). Today's own workout opens as Today.
  function openDay(sid) {
    ui.focus = null;
    ui.day = null;
    ui.view = "home";
    if (!itemOf(sid) || todayShown() === sid) return;
    const r = rollPlan().find((x) => x.sid === sid);
    ui.day = { sid, d: S.done[sid] || (r ? r.eff : "") };
  }
  // The program week right after a finished one: starting it moves the plan on.
  function isNextWeek(it) {
    const nx = S.phase === "Phase 1" && S.week >= 8 ? { phase: "Phase 2", week: 1 } : { phase: S.phase, week: S.week + 1 };
    return it.phase === nx.phase && it.week === nx.week && curItems().every((x) => S.done[x.sid]);
  }
  function stepTop(ds, k) {
    const s = ds.stops[k],
      off = s.kind !== "today",
      it = off && !s.d ? itemOf(s.sid) : null,
      dt = it ? (it.phase === "Phase 2" ? "Season week " + it.week : "Week " + it.week + " · " + it.def.day) : off ? (s.kind === "done" ? "Done · " : "Planned · ") + parse(s.d).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" }) : longDate(s.d),
      arrow = (n, icn, lab, dis) => `<button data-act="day" data-k="${n}" class="td-step" aria-label="${lab}"${dis ? " disabled" : ""}>${ic(icn, 18)}</button>`,
      right = off ? `<button data-act="day0" class="td-back">${ic("back", 14)} Today</button>` : `<span class="td-nm">${esc(P.name || "Athlete")}</span>`;
    return `<div class="td-top"><span class="td-stepper">${arrow(-1, "back", "Previous workout day", k <= 0)}<span class="td-date${off ? " td-date-off" : ""}">${esc(dt)}</span>${arrow(1, "next", "Next workout day", k >= ds.stops.length - 1)}</span>${right}</div>`;
  }
  function viewHome() {
    const ds = dayStops(),
      k = dayAt(ds),
      s = ds.stops[k];
    if (s.kind !== "today") {
      const it = itemOf(s.sid),
        page = (d, note, mode) => `<div class="td td-off">${workoutHTML(s.sid, d, note, "", "", mode, stepTop(ds, k), it && !it.holds ? ribbonHTML(it) : "")}</div>`;
      let def = runDef(s.sid);
      if (s.kind === "done") return page(def, "", "done");
      // An owed jump test rides on the first planned workout only (spec 11 §5.3).
      if (def.sc && def.sc.moved) {
        const first = ds.stops.slice(ds.at, k).some((x) => x.sid && !S.done[x.sid] && (runDef(x.sid).sc || {}).moved);
        if (first) {
          def = Object.assign({}, def, { ex: def.ex.filter((x) => x.o !== "TX"), mins: def.mins - 8 });
          def.sc = Object.assign({}, def.sc, { moved: null });
        }
      }
      return page(def, "start any time", "plan");
    }
    const it = homeSession(),
      st = todayState(it),
      t = today(),
      top = stepTop(ds, k),
      rib = ribbonHTML(it || curItems()[0]),
      wrap = (h) => `<div class="td">${h}</div>`,
      work = (sid, def, note, links, back, mode) => wrap(workoutHTML(sid, def, note, links, back, mode, top, rib)),
      msg = (eb, h, p, body, img) => wrap(todayPage(top, `<span class="td-eb">${eb}</span><h1 class="td-title">${h}</h1><p class="td-msg">${p}</p>`, rib, body, img));
    if (st === "weekdone") {
      const btn = S.phase === "Phase 1" && S.week >= 8 ? "START PHASE 2 · IN-SEASON" : "START WEEK " + (S.week + 1);
      return msg("This week", "Week done", "Every workout this week is finished.", `<div class="td-foot"><button data-act="nextweek" class="cta">${btn}</button></div>`);
    }
    if (st === "holds") {
      const hs = holdsSid(it.week),
        note = `<div class="td-line">Games and practices fill this week · holds only</div>`;
      return work(hs, runDef(hs), note, `<button data-act="begin" data-sid="${it.sid}" class="lnk">Do the ${esc(it.def.title)} instead</button>`);
    }
    if (st === "first") {
      const n = diffDays(t, it.eff);
      return work(it.sid, runDef(it.sid), `First workout ${n === 1 ? "tomorrow" : "in " + n + " days"}. Here's a look while you wait.`, "", "", "plan");
    }
    if (st === "game" || st === "rest") {
      const game = st === "game",
        pinned = game && it.eff <= t,
        line = game && it.base === t && !pinned ? "Moved to " + wkDay(it.eff) : "Next workout · " + wkDay(it.eff);
      const btn = `<button data-act="begin" data-sid="${it.sid}" class="cta">START IT TODAY</button><div class="links"><button data-act="tab" data-v="program" class="lnk">See my plan</button></div>`;
      return msg("Today", game ? "Game day" : "Rest day", game ? "Play well! Every workout is still open." : "Nothing planned. Want to train anyway? Go for it.", `${nextCard(it, line)}<div class="td-foot">${btn}</div>`, game ? "" : "hero_rest");
    }
    const sid = it.sid,
      def = runDef(sid),
      note = todayLineHTML(sid, def) || (isPractice(t) && !S.done[sid] ? `<div class="td-line">Practice today</div>` : ""),
      back = ui.focus && ui.focus === sid && (!nextItem() || nextItem().sid !== sid) ? `<button data-act="unfocus" class="lnk">${ic("back", 14)} Next up</button>` : "";
    return work(sid, def, note, "", back);
  }

  const heightDue = () => {
    const h = S.heights.slice().sort((a, b) => (a.d < b.d ? -1 : 1)).pop();
    return !h || diffDays(h.d, today()) >= 30;
  };

  /* ---------- PLAYER (one exercise per screen) ---------- */
  const firstOpenSet = (arr, n) => {
    for (let k = 0; k < n; k++) if (!arr[k]) return k;
    return -1;
  };
  function isOpen(sid, def, j) {
    const i = exInfo(sid, def.ex[j]);
    return firstOpenSet(setsOf(sid, i.e), i.n) >= 0;
  }
  // "Pair with Wall Sit: swap after each set" for supersets (spec 17, F7).
  function pairTxt(def, sid, idx) {
    const x = def.ex[idx];
    if (!x.ss) return "";
    const o = def.ex.map((e, j) => (j !== idx && e.ss && e.g === x.g ? exInfo(sid, e) : null)).filter((i) => i && !i.skip);
    return o.length ? "Pair with " + o.map((i) => i.label).join(" and ") + ": swap after each set" : "";
  }
  // The weight in the box = the weight saved with the set (spec 17, F6): typed · last set's · last time's. "" = none, or cleared.
  const isLoaded = (ex) => /\d/.test(String(ex.l));
  function kgFor(sid, ex, k) {
    const a = (S.kg[sid] || {})[ex.o] || [];
    if (a[k] != null) return a[k];
    for (let j = k - 1; j >= 0; j--) if (parseFloat(a[j]) > 0) return a[j];
    const l = S.lastKg[kgKey(ex)];
    return parseFloat(l) > 0 ? String(l) : "";
  }
  // Remember the open exercise and the running rest, so a reload carries on there (spec 17, F8).
  function savePos() {
    const pl = ui.pl;
    if (ui.view !== "player" || !pl || pl.fin || pl.wu || S.done[pl.sid]) return;
    const ex = runDef(pl.sid).ex[pl.idx],
      rest = T.mode !== "rest" ? 0 : T.end || (T.left ? Date.now() + T.left : 0),
      p = S.pos;
    if (!ex || (p && p.sid === pl.sid && p.o === ex.o && p.rest === rest)) return;
    S.pos = { sid: pl.sid, o: ex.o, rest, tot: rest ? T.total : 0 };
    save();
  }
  /* The warm-up is the first step of the workout (spec 17 §2.2): tick the lines, or Next. */
  function warmHTML(sid, def) {
    const w = warmOn(sid) || { on: [] },
      L = warmList(),
      k = L.findIndex((_, j) => !w.on[j]),
      rows = L.map((x, j) => `<button data-act="wutog" data-k="${j}" class="srow ${w.on[j] ? "srow-on" : j === k ? "srow-cur" : "srow-up"}" aria-pressed="${!!w.on[j]}"><span class="srow-m">${w.on[j] ? ic("check", 18) : "<span></span>"}</span><span class="srow-t"><b>${esc(x.t)}</b></span><span class="wu-d tnum">${esc(x.d)}</span></button>`).join("");
    return `<div class="pl pl3"><div id="plTop"><div class="pl-top"><button data-act="plback" class="pl-back" aria-label="Exit workout">${ic("close", 22)}</button><h1 class="pl-name">Warm-up</h1><button data-act="plpause" class="pl-clock tnum" aria-label="Pause workout">${ic("pause", 14)}<span id="plClock">${fmtDur(clockMs(sid))}</span></button></div><div class="pl-pos"><span class="pl-of">${wuMins(sid)} min · then ${def.ex.length} exercises</span><div class="pl-prog"></div><button data-act="plmore" class="pl-more" aria-label="All exercises">${ic("more", 18)}</button></div></div><div id="plBody" class="pl-body3"><div class="pl-scroll"><p class="wu-p">Easy pace. You should feel warm, not tired.</p><div class="srows">${rows}</div></div></div></div><div id="plBar" class="pl-bar pl-bar1 dock-b"><button data-act="wugo" class="bar-p">${k < 0 ? "Start exercise 1" : `Complete ${k + 1} of ${L.length}`}</button><button data-act="plfwd" class="bar-n" aria-label="Skip to exercise 1">Next ${ic("next", 16)}</button></div><div id="plPause">${pauseHTML(sid)}</div>`;
  }
  const pauseHTML = (sid) =>
    ui.pl.paused
      ? `<div class="pl-pause" role="dialog" aria-label="Paused"><div class="eyebrow">Paused</div><div class="pl-pause-t tnum">${fmtDur(clockMs(sid))}</div><p class="text-sm text-ash">Timers are stopped. Your sets are saved.</p><button data-act="plresume" class="cta">Resume</button><button data-act="plback" class="lnk">End workout</button></div>`
      : "";
  function warmTick(k, toggle) {
    const sid = ui.pl.sid;
    if (!warmOn(sid)) S.warm = { sid, d: today(), on: [], ok: 0 };
    S.warm.on = warmList().map((_, j) => (j === k ? (toggle && S.warm.on[j] ? 0 : 1) : S.warm.on[j] ? 1 : 0));
    save();
  }
  // Leave the warm-up for the first open exercise. skip = Next with lines still open.
  function warmEnd(skip) {
    const sid = ui.pl.sid,
      def = runDef(sid);
    if (!warmOn(sid)) S.warm = { sid, d: today(), on: [], ok: 0 };
    S.warm.ok = 1;
    save();
    ui.pl.wu = false;
    ui.pl.idx = firstOpenEx(sid, def);
    render();
    if (!skip) toast("Next: " + exInfo(sid, def.ex[ui.pl.idx]).label);
  }
  function firstOpenEx(sid, def) {
    for (let j = 0; j < def.ex.length; j++) if (isOpen(sid, def, j)) return j;
    return 0;
  }
  // Where to go after finishing a set: superset partner (no rest), else rest + next round / next exercise.
  function afterSet(sid, def, idx) {
    const ex = def.ex,
      mem = ex.map((e, j) => (e.g === ex[idx].g ? j : -1)).filter((j) => j >= 0),
      ss = !!ex[idx].ss && mem.length > 1;
    if (ss) {
      const nx = mem.find((j) => j > idx && isOpen(sid, def, j));
      if (nx !== undefined) return { idx: nx, rest: 0 };
    }
    const rest =
      exInfo(sid, ex[idx]).rest ||
      Math.max.apply(
        null,
        mem.map((j) => ex[j].r),
      );
    let t;
    if (ss) t = mem.find((j) => isOpen(sid, def, j));
    else if (isOpen(sid, def, idx)) t = idx;
    else t = mem.find((j) => j > idx && isOpen(sid, def, j));
    for (let j = mem[mem.length - 1] + 1; t === undefined && j < ex.length; j++)
      if (isOpen(sid, def, j)) t = j;
    for (let j = 0; t === undefined && j < ex.length; j++) if (isOpen(sid, def, j)) t = j;
    return { idx: t === undefined ? idx : t, rest };
  }
  // "All reps stuck clean?" progression tap (spec 02 §4.1), shown once every set of the drill is done.
  const tapOpen = (sid, i) =>
    i.tap && firstOpenSet(setsOf(sid, i.e), i.n) < 0;
  function cleanCard(sid, i) {
    const key = bwKey(sid, i.e.o),
      v = S.clean[key],
      hold = stageHold(sid),
      st =
        v === true && S.stage.up === key
          ? "Moved up to " + stageTxt(S.stage.plant)
          : v === false
            ? "Repeat " + stageTxt(Math.min(S.stage.plant, stageCapOf(sid))) + " next session"
            : hold || "Clean → " + stageTxt(S.stage.plant + 1),
      b = (y, t, on) =>
        `<button data-act="clean" data-sid="${sid}" data-o="${esc(i.e.o)}" data-y="${y}" class="pbtn${on ? " pbtn-on" : ""}">${t}</button>`;
    return `<div class="tap"><b>Did you land every jump quietly and hold it?</b><span class="tap-s">No stutter, no extra step, knees over toes.</span><div class="tap-row">${b(1, ic("check", 16) + " Yes", v === true)}${b(0, ic("close", 16) + " Not yet", v === false)}</div><span class="tap-s">${esc(st)}</span></div>`;
  }
  const openTaps = (sid, def) =>
    def.ex.map((ex) => exInfo(sid, ex)).filter((i) => tapOpen(sid, i) && S.clean[bwKey(sid, i.e.o)] === undefined);
  function finishHTML(sid, def) {
    const st = stats(sid, def),
      open = openTaps(sid, def),
      // spec 14 §5.11: one clean-rep question for the whole session.
      taps = open.length === 1 ? cleanCard(sid, open[0]) : open.length ? `<div class="tap"><b>Did you land every jump quietly and hold it?</b><span class="tap-s">On every jump today: no stutter, no extra step, knees over toes.</span><div class="tap-row"><button data-act="cleanall" data-sid="${sid}" data-y="1" class="pbtn">${ic("check", 16)} Yes</button><button data-act="cleanall" data-sid="${sid}" data-y="0" class="pbtn">${ic("close", 16)} Not yet</button></div></div>` : "",
      watch = "",
      ended = st.done < st.total,
      test = S.tests.find((x) => x.at === sid),
      n = ended ? null : rollPlan().find((x) => !S.done[x.sid] && x.sid !== sid),
      next = n ? `<div class="fin-nx"><span class="eyebrow">Next workout</span><b>${esc(runDef(n.sid).title || sessTitle(n))} · ${esc(diffDays(today(), n.eff) > 6 ? fmt(n.eff) : wkDay(n.eff))}</b></div>` : ended ? `<p class="text-sm text-bone2 mt-3">Your sets are saved. Carry on any time.</p>` : "";
    return `<div class="pl pl-fin"><div class="fin-ic">${ic("star", 44)}</div><h1 class="h1">${st.done < st.total ? "Workout ended" : "Session complete"}</h1><p class="text-bone2 mt-1">${clockMs(sid) ? fmtDur(clockMs(sid)) + " · " : ""}${st.done}/${st.total} sets${st.cDone ? " · " + st.cDone + " jumps" : ""}</p>${test ? testResult(test) : ""}${next}<p class="text-sm text-ash mt-3">Rest up, eat protein, sleep 8.5+ hours.</p>${taps ? `<div class="mt-4">${taps}</div>` : ""}${watch ? `<div class="fin-lib"><div class="eyebrow">Watch again</div><div class="fin-lib-l">${watch}</div></div>` : ""}<button data-act="finish" class="cta mt-4">Back to Home</button></div>`;
  }
  // Max Touch aim line (spec 03 §6.5.4): 2–5 cm above the best touch so far.
  function aimTxt() {
    const b = bestTouch();
    return b ? MAXJ.aim + ": " + (b + 2) + "–" + (b + 5) + " cm (best " + b + ")" : MAXJ.none;
  }
  // Best-touch input after the last Max Touch set → S.touches (spec 03 §6.4).
  function touchForm(sid, ex) {
    const t = S.touches.find((x) => x.sid === sid && x.o === ex.o);
    return `<label class="kgrow"><input id="touchCm" type="number" inputmode="decimal" step="0.5" min="150" max="400" placeholder="cm" value="${t ? t.cm : ""}" class="kgin"><span class="text-sm text-ash">best touch</span><button data-act="touch" data-sid="${sid}" data-o="${esc(ex.o)}" class="pbtn">${t ? "Update" : "Save"}</button></label>`;
  }
  function recordTouch(sid, ex, v) {
    const cm = Math.round(parseFloat(String(v).replace(",", ".")) * 10) / 10;
    if (!(cm >= 150 && cm <= 400)) return "Touch height: 150–400 cm";
    S.touches = S.touches.filter((x) => !(x.sid === sid && x.o === ex.o));
    S.touches.push({ d: today(), sid, o: ex.o, cm, foot: ex.foot || "2", ball: !!ex.ball });
    return null;
  }
  // Result card of one jump test (spec 17 §2.3): the touch, the goal, the change since the first test.
  const testEdit = (ex) => !!(ui.pl && ui.pl.tedit && ex.test && ui.pl.tedit === ex.o);
  function testResult(r) {
    const first = S.tests.slice().sort((a, b) => (a.d < b.d ? -1 : 1))[0],
      d = r1(r.appTouch - first.appTouch),
      best = bestTouch(),
      chg = r === first ? "This is your starting point." : d > 0 ? d + " cm closer than your first test" : best > r.appTouch ? "Your best is still " + best + " cm" : "Same as your first test";
    return `<div class="tst tst-r"><span class="eyebrow">Test saved</span><span class="tst-big tnum">Touch ${r.appTouch} cm</span><span class="tst-g">Goal ${DUNK_CM} cm · ${r.appTouch >= DUNK_CM ? "reached!" : r1(DUNK_CM - r.appTouch) + " cm to go"}</span><b class="text-gold-hi">${esc(chg)}</b><span class="text-xs text-ash">Standing jump ${r1(r.standTouch - r.reach)} cm · approach jump ${r1(r.appTouch - r.reach)} cm</span><button data-act="tedit" class="pbtn pbtn-sm tst-e">Wrong number? Fix it</button></div>`;
  }
  // Test form (§6.5.5): reach, standing touch, approach touch; best of 3 each.
  function testForm(sid, ex) {
    const rec = testOf(ex.o === "TX" ? (owedTest() || {}).sid : sid),
      prev = S.tests.length ? S.tests[S.tests.length - 1] : null,
      done = firstOpenSet(setsOf(sid, ex), ex.s || 1) < 0;
    let now = null; // the saved test being corrected
    if (done) {
      const r = S.tests.slice().reverse().find((x) => x.at === sid) || rec;
      if (r && !testEdit(ex)) return testResult(r);
      if (r) now = r;
    }
    const f = (id, l, v, sub) =>
      `<label class="tst-f"><span>${l}<i>${sub}</i></span><input id="${id}" type="number" inputmode="decimal" step="0.5" min="100" max="400" placeholder="cm" value="${v == null ? "" : esc(v)}" class="kgin"></label>`;
    return `<div class="tst"><b>${prof() === "youth" ? "This is a check, not a contest." : "Same shoes and wall as last time."}</b><p class="tst-p">Mark each touch with tape or chalk, then measure from the floor.${prof() === "youth" ? " Same shoes and wall as last time." : ""}</p>${f("tReach", "1. Standing reach", now ? now.reach : prev ? prev.reach : null, "flat feet, arm up")}${f("tStand", "2. Standing touch", now && now.standTouch, "3 tries, rest 60–90 s, keep the best")}${f("tApp", "3. Approach touch", now && now.appTouch, "3 tries, rest 60–90 s, keep the best")}${ex.monthly && heightDue() ? `<label class="tst-f"><span>Height<i>optional · shoes off</i></span><input id="tHeight" type="number" inputmode="decimal" step="0.1" min="100" max="230" placeholder="cm" class="kgin"></label>` : ""}</div>`;
  }
  // The one primary action of the Player (spec 05 §3.6.1, labels spec 12 §3). run = timerRun(): "hold" | "switch" | "rest" | null.
  // Rest never changes the button (spec 15 §5): the next set can start at any moment.
  function plAction(sid, def, idx, run) {
    const i = exInfo(sid, def.ex[idx]),
      ex = i.e,
      rec = setsOf(sid, ex),
      k = firstOpenSet(rec, i.n),
      left = i.n - rec.slice(0, i.n).filter(Boolean).length,
      others = def.ex.some((_, j) => j !== idx && isOpen(sid, def, j));
    if (run === "hold" || run === "switch") return { act: "plstop", t: "Stop" };
    if (ex.test && (left > 0 || testEdit(ex))) return { act: "plset", t: "Save test" };
    if (left <= 0) {
      return others ? { act: "plnext", t: "Next exercise" } : { act: "plend", t: "Finish workout" };
    }
    if (ex.u === "sec") return { act: "plhold", t: "Start hold · Set " + (k + 1) };
    return { act: "plset", t: !others && left === 1 ? "Finish workout" : "Complete Set " + (k + 1) };
  }
  /* Video slot (spec 05 §3.7, shared with the Video Library, spec 08 §7.3): 16:9 embed, the Demo autoplays muted
     and loops, the Explainer waits for a tap; offline or no link → the exercise art (+ a message when offline).
     clips = [{ id, lab }] · k = selected clip · e = exercise (for the art) · act = tab action · offBtn = button under the offline message. */
  // pl (Player only, spec 12 §2.3): a vertical clip (a Short, or ar "9:16") gets a 9:16 box; the Demo embeds bare.
  const isVert = (id) => !!(DEMO_MAP[id] && (DEMO_MAP[id].ar === "9:16" || /\/shorts\//.test(DEMO_MAP[id].u || "")));
  function videoSlot(clips, k, e, name, act, offBtn, pl) {
    const vids = clips.filter((c) => DEMO_MAP[c.id] && DEMO_MAP[c.id].u),
      vk = Math.max(0, Math.min(k | 0, vids.length - 1)),
      vidId = vids[vk] ? vids[vk].id : "",
      yid = vidId ? ytId(DEMO_MAP[vidId].u) : null,
      online = navigator.onLine !== false,
      vert = !!pl && !!vidId && isVert(vidId);
    let slot;
    if (yid && online)
      slot = `<div class="yt-wrap${vert ? " yt-vert" : ""}"><iframe src="${ytSrc(vidId, !isExpl(vidId), pl && !isExpl(vidId))}" title="${esc(name)} ${isExpl(vidId) ? "explainer" : "demo"}" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture"></iframe></div>`;
    else
      slot = `<div class="pv-art${vert ? " yt-vert" : ""}">${thumb(e, 1)}${yid ? `<div class="pv-msg"><b>Video needs internet</b><span>The Guide works offline.</span>${offBtn || ""}</div>` : ""}</div>`;
    const tabs =
      vids.length > 1
        ? `<div class="pv-tabs" role="tablist">${vids.map((x, j) => `<button data-act="${act}" data-k="${j}" role="tab" aria-selected="${j === vk}" class="pv-tab${j === vk ? " pv-tab-on" : ""}">${esc(x.lab)}</button>`).join("")}</div>`
        : "";
    return { slot, tabs, vk, id: vidId, vert, key: [vidId, online ? 1 : 0].join("|") };
  }
  /* Workout mode (spec 12): header · progress · video (9:16 for Shorts) · cue + expand · How to do it · set rows ·
     timer strip · one fixed button. The Player fills one screen; only the set area scrolls. */
  function viewPlayer() {
    const pl = ui.pl,
      def = pl && runDef(pl.sid);
    if (!def || !def.ex.length) {
      ui.view = "home";
      return viewHome();
    }
    const sid = pl.sid,
      N = def.ex.length;
    pl.idx = Math.max(0, Math.min(N - 1, pl.idx | 0));
    if (pl.fin) return finishHTML(sid, def);
    if (pl.wu) return warmHTML(sid, def);
    const ex0 = def.ex[pl.idx],
      i = exInfo(sid, ex0),
      ex = i.e,
      rec = setsOf(sid, ex),
      pair = pairTxt(def, sid, pl.idx);
    let k = firstOpenSet(rec, i.n);
    const all = k < 0;
    if (all) k = i.n - 1;
    const sec = ex.u === "sec",
      loaded = isLoaded(ex),
      run = timerRun(),
      busy = run === "hold" || run === "switch", // a rest never hides or blocks anything
      act = plAction(sid, def, pl.idx, run),
      ids = demoIds(i),
      canBw = !!bwDef(ex0);
    // At most two chips, only for things that change how the move is done.
    const chips = [];
    if (i.max) chips.push(chip("MAX INTENT", "bg-gold text-ink"));
    if (i.stage) chips.push(chip(esc(stageTxt(i.stage)), "bg-gold/20 text-gold-hi"));
    if (ex.bwd) chips.push(chip("Bodyweight mode", "bg-pgreen/20 text-pgreen"));
    // The test form takes the place of the set rows. head = the row that carries "How to do it".
    let main = "",
      head = "";
    if (ex.test) main = testForm(sid, ex);
    else {
      // Set rows (spec 12 §2.6): done (tap to undo) · current (gold, kg input) · upcoming.
      const tgt = `${esc(i.tgt)}${sec ? "s hold" : " reps"}${ex.per ? " / " + esc(ex.per) : ""}`,
        sub = [];
      if (tempoOf(i)) sub.push(esc(tempoOf(i)));
      if (loaded) sub.push("Target " + esc(wl(ex.l)));
      if (isPlyo(ex)) sub.push(i.cps + " jumps");
      const rows = Array.from({ length: i.n }, (_, j) => {
        const done = !!rec[j],
          cur = j === k && !all && !done,
          st = done ? "srow-on" : cur ? "srow-cur" : "srow-up",
          mark = done ? ic("check", 18) : "<span></span>",
          body = `<span class="srow-m">${mark}</span><span class="srow-n tnum">${j + 1}</span><span class="srow-t"><b class="tnum">${tgt}</b>${cur && sub.length ? `<i>${sub.join(" · ")}</i>` : ""}</span>`,
          kg =
            cur && loaded && !busy
              ? `<input data-act="kg" data-sid="${sid}" data-o="${esc(ex.o)}" data-k="${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="kg" value="${esc(kgFor(sid, ex, k))}" class="kgin srow-kg" aria-label="kg lifted, set ${k + 1}">`
              : "";
        return done
          ? `<button data-act="dot" data-k="${j}" class="srow ${st}" aria-label="Set ${j + 1} done, tap to undo">${body}</button>`
          : `<div class="srow ${st}"${cur ? ' aria-current="step"' : ""}>${body}${kg}</div>`;
      }).join("");
      head = `${chips.slice(0, 2).join("")}${canBw ? `<button data-act="bw" class="pbtn pbtn-sm${ex.bwd ? " pbtn-on" : ""}">BW</button>` : ""}`;
      main = `<div class="srows">${rows}</div>`;
      if (!busy) {
        if (tapOpen(sid, i)) main += cleanCard(sid, i);
        if (i.max) main += `<div class="aim">${esc(aimTxt())}</div>`;
        else if (i.maxWhy) main += `<div class="aim aim-off">Sub-max today · ${esc(i.maxWhy)}</div>`;
        if (i.max && i.e.touch && all) main += touchForm(sid, i.e);
      }
    }
    // How to do it (spec 14 §5.4): opens a bottom sheet (howSheet) with the Modify line, the steps and Avoid.
    const howBody = "",
      how = `<button data-act="plhow" class="how-t" aria-haspopup="dialog" aria-expanded="false">How to do it ${ic("down", 16)}</button>`;
    // Video slot: always on screen. Demo autoplays muted + loops; the Explainer never autoplays. Expand is our own overlay.
    if (pl.vkAt !== pl.idx) {
      pl.vk = 0;
      pl.vkAt = pl.idx;
      pl.full = false;
      pl.how = false;
    }
    const vs = videoSlot(
      ids.map((id) => ({ id, lab: isExpl(id) ? "Explainer" : "Demo" })),
      pl.vk,
      ex,
      shortN(i.name),
      "plvid",
      `<button data-act="plhow" class="pbtn">${ic("info", 14)} How to do it</button>`,
      true,
    );
    const live = !!vs.id && navigator.onLine !== false,
      vkey = [sid, pl.idx, vs.key].join("|");
    const prog = def.ex
      .map((e, j) => {
        const ij = exInfo(sid, e),
          done = firstOpenSet(setsOf(sid, ij.e), ij.n) < 0;
        return `<span class="pseg${done ? " pseg-on" : ""}${j === pl.idx ? " pseg-cur" : ""}" aria-hidden="true"><span></span></span>`;
      })
      .join("");
    // Timer strip (spec 12 §2.7): drawTimer() fills it; rest has −15 · +15 · Skip, and never blocks.
    const tmr = run
      ? `<div id="tmr" class="tmr${run === "rest" ? "" : " tmr-hold"}" role="timer" aria-live="off"><div class="tmr-r"><span id="tmrSub" class="tmr-l"></span><span id="tmrTxt" class="tmr-v tnum"></span>${run === "rest" ? `<span class="tmr-b"><button data-act="plminus" class="tmr-btn" aria-label="Rest 15 seconds less">−15</button><button data-act="plplus" class="tmr-btn" aria-label="Rest 15 seconds more">+15</button><button data-act="plskiprest" class="tmr-btn">Skip</button></span>` : ""}</div><div class="tmr-track"><span id="tmrBar"></span></div></div>`
      : "";
    const pause = pauseHTML(sid);
    return `<div class="pl pl3"><div id="plTop"><div class="pl-top"><button data-act="plback" class="pl-back" aria-label="Exit workout">${ic("close", 22)}</button><h1 class="pl-name">${esc(i.label)}</h1><button data-act="plpause" class="pl-clock tnum" aria-label="Pause workout">${ic("pause", 14)}<span id="plClock">${fmtDur(clockMs(sid))}</span></button></div><div class="pl-pos"><span class="pl-of">Exercise ${pl.idx + 1} of ${N}${i.vl ? ` · <b class="pl-vr">${esc(i.vl)}</b>` : ""}</span><div class="pl-prog">${prog}</div><button data-act="plmore" class="pl-more" aria-label="More options for this exercise">${ic("more", 18)}</button></div></div><div id="pv" class="pv pv-pl${vs.vert ? " pv-vert" : ""}${pl.full && live ? " pv-full" : ""}" data-k="${esc(vkey)}">${vs.slot}${vs.tabs}<button data-act="plfull" class="pv-x" aria-label="Close full screen">${ic("close", 22)}</button></div><div id="plBody" class="pl-body3"><div class="pl-cue1"><p>${esc(i.cue)}</p>${live ? `<button data-act="plfull" class="pl-exp" aria-label="Expand video">${ic("expand", 20)}</button>` : ""}</div><div class="pl-scroll"><div class="sets-h">${how}${head}</div>${pair ? `<p class="pl-pair">${esc(pair)}</p>` : ""}${howBody}${main}</div>${tmr}</div></div><div id="plBar" class="pl-bar pl-bar1 dock-b"><button data-act="${act.act}" class="bar-p">${esc(act.t)}</button>${all ? "" : `<button data-act="plfwd" class="bar-n" aria-label="${pl.idx < N - 1 ? "Next exercise" : "Finish workout"}">${pl.idx < N - 1 ? "Next" : "Finish"} ${ic("next", 16)}</button>`}</div><div id="plPause">${pause}</div>`;
  }



  /* ---------- PROGRAM MAP (spec 05 §3.3) ---------- */
  // Quality meters: logged sets / planned sets per quality across the phase so far.
  function qualMeters() {
    const tot = {},
      dn = {};
    // Only what was due (spec 17, F4): finished weeks, plus workouts of this week that have been started.
    const due = (it) => it.phase !== S.phase || it.week < S.week || S.done[it.sid] || Object.values(S.sets[it.sid] || {}).some((a) => (a || []).some(Boolean));
    ordered().filter(due).forEach((it) =>
      it.def.ex.forEach((ex) => {
        const i = exInfo(it.sid, ex), // this athlete's own sets
          q = ex.ql;
        if (!QUAL[q] || i.skip) return;
        tot[q] = (tot[q] || 0) + i.n;
        dn[q] = (dn[q] || 0) + Math.min(i.n, ((S.sets[it.sid] || {})[ex.o] || []).filter(Boolean).length);
      }),
    );
    return Object.keys(QUAL)
      .filter((q) => tot[q]) // nothing due yet is not 0%
      .map((q) => {
        const p = tot[q] ? Math.round((100 * (dn[q] || 0)) / tot[q]) : 0;
        return `<button data-act="libq" data-v="${q}" class="qm qm-b" aria-label="${esc(QUAL[q].n)} ${p}%: open its videos"><span class="qm-h">${ic(q, 18)}<b>${esc(QUAL[q].n)}</b><span class="tnum">${p}%</span></span><span class="meter"><i style="width:${p}%"></i></span><p>${esc(QUAL[q].court)}</p></button>`;
      })
      .join("");
  }
  // Plan model (spec 10 §7): the active program and its headline numbers.
  function programModel() {
    const p2 = S.phase === "Phase 2",
      pp = phaseProgress(),
      js = jumpSummary(),
      fi = finishInfo();
    let gap,
      gapSid = "";
    if (js) gap = js.gap <= 0 ? "Reached" : js.gap + " cm";
    else {
      const tx = rollPlan().find((x) => (runDef(x.sid) || { ex: [] }).ex.some((e) => e.test));
      if (tx) gapSid = tx.sid;
      gap = tx ? "Test " + parse(tx.eff).toLocaleDateString("en-AU", { weekday: "short" }) : "No test yet";
    }
    return {
      phase: S.phase,
      week: S.week,
      done: pp.done,
      total: pp.total,
      gap,
      gapSid,
      finish: p2 ? (js && js.best ? js.best + " cm" : "—") : fi.complete ? "Done" : fmt(fi.date),
      next: p2 ? null : "Phase 2",
      completed: p2 ? "Phase 1" : null,
    };
  }
  // One week row of a block (spec 10 §7 item 3): tap the week → Week detail, tap a workout → that workout (spec 15 §4).
  function weekRow(w) {
    const ss = weekSessions("Phase 1", w),
      nd = ss.filter((x) => S.done[x.sid]).length,
      full = nd === ss.length,
      cur = S.phase === "Phase 1" && S.week === w,
      W = WEEKS[w] || {},
      stat = cur ? nd + "/" + ss.length + " · now" : !full && (w === 4 || w === 8) ? "Test" : !full && w === 7 ? "Max" : nd + "/" + ss.length,
      days = ss.map((x) => `<button data-act="open" data-sid="${x.sid}" class="pl-day${S.done[x.sid] ? " pl-day-on" : ""}">${S.done[x.sid] ? ic("check", 12) + " " : ""}${esc(x.def.title)}</button>`).join("");
    return `<div class="pl-wkw${cur ? " pl-wkw-cur" : ""}"><button data-act="planwk" data-w="${w}" class="pl-wk${cur ? " pl-wk-cur" : ""}${full ? " pl-wk-done" : ""}"><span class="pl-wk-n">${full ? ic("check", 16) : w}</span><span class="pl-wk-b"><b>${esc(ss[0].def.theme)}</b><span>${esc(W.goal || "")}</span></span><span class="pl-wk-s">${esc(stat)}</span></button><div class="pl-days">${days}</div></div>`;
  }
  const P1_BLOCKS = [
    ["Control", "Weeks 1–4", [1, 2, 3, 4]],
    ["Speed", "Weeks 5–8", [5, 6, 7, 8]],
  ];
  const blocksHTML = (fold) =>
    P1_BLOCKS.map((b) => {
      const rows = b[2].map(weekRow).join(""),
        cur = S.phase === "Phase 1" && b[2].includes(S.week);
      // spec 14 §5.6: the current block shows its weeks; the other block is one row that opens on tap.
      return fold && !cur
        ? `<details class="pl-blk pl-blk-d"><summary class="pl-blk-h"><b>${b[0]}</b><span>${b[1]}</span></summary>${rows}</details>`
        : `<section class="pl-blk"><div class="pl-blk-h"><b>${b[0]}</b><span>${b[1]}</span></div>${rows}</section>`;
    }).join("");
  function viewProgram() {
    const m = programModel(),
      p2 = m.phase === "Phase 2",
      pct = m.total ? Math.round((100 * m.done) / m.total) : 0;
    let h = banHTML("hero_plan", "ban-pl", `<h1 class="pl-h1">Plan</h1>`) + roadHTML() + milestonesHTML() + liftsCard();
    h += `<section class="pl-active"><div class="pl-a-top"><span class="pl-eb">Your program · active</span></div><div class="pl-a-t">${p2 ? "Phase 2" : "Phase 1"}</div><div class="pl-a-s">${p2 ? "In-season" : "Pre-season"}</div><p class="pl-a-d">${p2 ? "Every week of the season, around your games and practices. Max rim touch every 2nd week." : "8 weeks · 3 workouts a week · about 22 min. Build the brake, then the approach, then your first max rim touches."}</p><div class="pl-prog"><span>Workouts done</span><b class="tnum">${m.done} / ${m.total}</b></div><div class="meter"><i style="width:${pct}%"></i></div>${p2 ? "" : `<div class="pl-prog"><span>Finishes</span><b class="tnum">${esc(m.finish)}</b></div>`}${p2 ? `<p class="pl-a-d">${streak()} in a row</p>` : ""}</section>`;
    if (p2) {
      const t = today(),
        rows = weekSessions("Phase 2", S.week)
          .map((it) => {
            const done = !!S.done[it.sid];
            return `<button data-act="open" data-sid="${it.sid}" class="pl-wk${done ? " pl-wk-done" : ""}"><span class="pl-wk-n">${done ? ic("check", 16) : ic("star", 14)}</span><span class="pl-wk-b"><b>${esc(it.def.title)}</b><span>${esc(todayGroups(it.sid).map((g) => g.label).join(" · "))}</span></span><span class="pl-wk-s">${done ? "Done" : ""}</span></button>`;
          })
          .join("");
      h += seasonMapHTML() + `<section class="pl-blk"><div class="pl-blk-h"><b>This week</b><span>Season week ${S.week}</span></div>${rows}</section>`;
      h += `<details class="pl-done"><summary>Completed · Phase 1 · Pre-season</summary>${blocksHTML()}</details>`;
    } else {
      h += blocksHTML(true);
      h += `<details class="pl-next"><summary class="pl-next-h"><span class="pl-eb pl-eb-ash">After Week 8 · In-season</span>${ic("down", 16)}</summary><p>Repeats every week of the season around your games and practices. Max rim touch every 2nd week.</p><div class="pl-days">${weekSessions("Phase 2", 1).map((x) => [x.sid, x.def]).concat([[holdsSid(1), HOLDS]]).map(([sid, d]) => `<button data-act="open" data-sid="${sid}" class="pl-day${S.done[sid] ? " pl-day-on" : ""}">${esc(d.title)} · ${withProfile(d).mins || d.mins} min</button>`).join("")}</div></details>`;
    }
    // spec 14 §5.6: meters only once there is something logged; the dunk goal shows once (the road on top, spec 17).
    const logged = Object.keys(S.done).length > 0 || Object.values(S.sets).some((x) => x && Object.keys(x).length);
    h += `<section class="pl-track"><h2 class="pl-sec-h">Sets done so far</h2>${logged ? `<div class="glass p-3 mb-3"><div class="qms">${qualMeters()}</div></div>` : `<p class="text-sm text-ash mb-3">Your progress shows here after your first workout.</p>`}</section>`;
    return h;
  }
  // Week detail (spec 10 §8): the week's workouts, what it leads to, then the long notes.
  function viewPlanWeek() {
    const w = Math.max(1, Math.min(8, ui.wk | 0 || S.week)),
      ss = weekSessions("Phase 1", w);
    if (!ss.length) return viewProgram();
    const W = WEEKS[w] || {},
      d0 = ss[0].def,
      t = today(),
      roll = rollPlan(),
      cur = S.phase === "Phase 1" && S.week === w,
      onSid = cur ? (ss.find((x) => !S.done[x.sid]) || {}).sid : null,
      qs = Object.keys(QUAL).filter((q) => ss.some((x) => x.def.ex.some((ex) => ex.ql === q))),
      nx = weekSessions("Phase 1", w + 1)[0];
    const rows = ss
      .map((it, k) => {
        const done = !!S.done[it.sid],
          r = roll.find((x) => x.sid === it.sid),
          on = it.sid === onSid,
          test = it.def.ex.some((ex) => ex.test),
          status = done ? "Done" : r && r.eff === t ? "Today" : on ? "Next" : test ? "Test day" : "",
          on_d = done ? S.done[it.sid] : r ? r.eff : "",
          sub = (on_d ? fmt(on_d) : it.def.day) + (it.def.sub ? " · " + it.def.sub : ""),
          badge = done ? ic("check", 16) : k + 1,
          body = `<span class="pw-n">${badge}</span><span class="pl-wk-b"><b>${esc(it.def.title)}</b><span>${esc(sub)}</span></span><span class="pl-wk-s">${esc(status)}</span>`;
        const mv = r && !done && cur ? `<button data-act="move" data-sid="${it.sid}" class="pw-mv pw-mv-i" aria-label="Move ${esc(it.def.title)} to another day">${ic("more", 18)}</button>` : "";
        return `<div class="pw-wrap"><button data-act="open" data-sid="${it.sid}" class="pw-row${on ? " pw-row-on" : ""}${done ? " pl-wk-done" : ""}">${body}</button>${mv}</div>`;
      })
      .join("");
    // A goal about one workout opens that workout (spec 15 §4).
    const U = W.next || null,
      tests = ss.find((x) => x.def.ex.some((ex) => !withProfile(ex).off && withProfile(ex).test)),
      maxes = ss.find((x) => x.def.ex.some((ex) => ex.max)),
      goal = (icn, h, sid) => (sid ? `<button data-act="open" data-sid="${sid}" class="pw-goal pw-goal-b">${ic(icn, 18)}<span>${h}</span></button>` : `<div class="pw-goal">${ic(icn, 18)}<span>${h}</span></div>`);
    let toward = "";
    if (U) toward += goal("star", `<b>${esc(U.t)}</b>${U.s ? `<br><span>${esc(U.s)}</span>` : ""}`, w === 7 ? maxes && maxes.sid : tests && /retest/i.test(U.t) ? tests.sid : "");
    if (tests && !(U && /retest/i.test(U.t))) toward += goal("rise", "<b>Jump test this week</b><br><span>Sets your dunk gap. A check, not a contest.</span>", tests.sid);
    if (maxes && w !== 7) toward += goal("rise", `<b>Max rim touch</b><br><span>${esc(MAXJ.none || "")}</span>`, maxes.sid);
    if (cur) toward += `<div class="pw-goal">${ic("road", 18)}<span><b>Approach speed now</b><br><span>${esc(stageTxt(S.stage.plant))}</span></span></div>`;
    return `${banHTML("hero_plan", "ban-wk", `<button data-act="tab" data-v="program" class="pw-back lnk lnk-gold">${ic("back", 16)} Phase 1 · Pre-season</button><div class="pw-head"><span class="pl-eb">${w <= 4 ? "Control" : "Speed"} · Week ${w} of 8</span><h1 class="pw-t">${esc(d0.theme)}</h1><p>${esc(W.goal || "")}</p></div>`)}<section class="pl-blk"><div class="pl-blk-h"><b>This week's workouts</b></div>${rows}</section>${toward ? `<section class="pl-blk"><div class="pl-blk-h"><b>What you're working towards</b></div><div class="pw-goals">${toward}</div></section>` : ""}<details class="pw-more"><summary class="pl-sec-h">More about this week</summary><div class="pills mb-3">${qs.map((q) => `<span class="pill">${ic(q, 13)} ${esc(QUAL[q].n)}</span>`).join("")}</div><h3 class="h3">What changes</h3><p class="text-sm text-bone2 mb-3">${esc(W.changes || "")}</p><h3 class="h3">On court</h3><p class="text-sm text-bone2 mb-3">${esc(W.court || "")}</p><button data-act="libwkgo" data-w="${w}" class="lnk lnk-gold">${ic("vid", 14)} Videos for this week</button>${nx ? `<button data-act="planwk" data-w="${w + 1}" class="lnk mt-3">Next week · <b class="text-bone">${esc(nx.def.theme)}</b></button>` : `<p class="text-sm text-ash mt-3">Next · Phase 2 in-season</p>`}</details>`;
  }
  // In-season map (spec 04 §6.4.5): this week and the next 2, game ● / practice ◐ / session ★ per day,
  // a session day opens its workout (spec 15 §4); header = season week · best touch · dunk gap.
  function seasonMapHTML() {
    const roll = rollPlan(),
      t = today();
    const wkRow = (k) => {
      const mon = addDays(S.weekStart, 7 * k),
        w = S.week + k,
        mx = isMaxWeek(w),
        mo = w >= 4 && w % 4 === 0;
      const cells = DAYS.map((dn, j) => {
        const d = addDays(mon, j),
          sess = Object.keys(S.done).find((x) => S.done[x] === d && itemOf(x)) || (roll.find((r) => r.eff === d && !r.holds) || {}).sid,
          ics = (isGame(d) ? ic("game", 12) : "") + (isPractice(d) ? ic("prac", 12) : "") + (sess ? ic("star", 12, "ic-gold") : "");
        const cls = "sm-d" + (d === t ? " sm-today" : ""),
          body = `<i>${dn[0]}</i><b>${ics || "·"}</b>`;
        return sess ? `<button data-act="open" data-sid="${sess}" class="${cls}" aria-label="Open the workout on ${esc(fmt(d))}">${body}</button>` : `<span class="${cls}">${body}</span>`;
      }).join("");
      return `<div class="sm-w"><div class="sm-h"><b>Week ${w}</b><span>${mx ? "Max week" : "Sub-max week"}${mo ? " · monthly check" : ""}</span></div><div class="sm-g">${cells}</div></div>`;
    };
    return `<section class="road glass"><div class="road-h"><b class="h2">Season week ${S.week}</b></div>${[0, 1, 2].map(wkRow).join("")}<div class="road-p2">${ic("game", 12)} game · ${ic("prac", 12)} practice · ${ic("star", 12)} session</div></section>`;
  }
  function viewPlan() {
    const roll = rollPlan(),
      rm = {},
      t = today();
    roll.forEach((r) => (rm[r.sid] = r));
    const items = curItems().map((it) => {
      const d = S.done[it.sid],
        off = d
          ? Math.min(6, Math.max(0, diffDays(S.weekStart, d)))
          : rm[it.sid]
            ? rm[it.sid].off
            : it.off;
      return Object.assign({}, it, { off });
    });
    let h = h1(
      "Plan",
      weekLabel() + " · " + fmt(S.weekStart) + " – " + fmt(addDays(S.weekStart, 6)),
    );
    h =
      `<button data-act="tab" data-v="program" class="lnk" style="margin-bottom:4px">${ic("back", 14)} Program</button>` +
      h;
    const card = (it) => {
      const rd = runDef(it.sid),
        st = stats(it.sid, rd),
        dt = dateOfOff(it.off),
        done = !!S.done[it.sid];
      const s = done
        ? ["Done", "bg-gold/20 text-gold-hi"]
        : st.done > 0
          ? ["In progress", "bg-gold/20 text-gold-hi"]
          : dt <= t
            ? ["Ready", "bg-gold/20 text-gold-hi"]
            : ["Planned", "bg-glass text-bone2"];
      const moved = (S.overrides[it.sid] ? " · moved" : "") + (rd.sc.moved ? " · test moved here" : "");
      return `<div class="rounded-xl bg-glass2 border border-trim p-3"><div class="flex items-start justify-between gap-2"><div class="min-w-0"><button data-act="open" data-sid="${it.sid}" class="font-bold leading-tight" style="text-align:left;min-height:44px">${esc(it.def.title)}</button><div class="text-xs text-ash mt-0.5">${rd.mins} min${moved}</div><div class="text-xs text-ash mt-1">${ic("bag", 12)} ${esc(eqFor(it.def.eq))}</div></div>${chip(s[0], s[1])}</div><div class="flex gap-2 mt-2"><button data-act="open" data-sid="${it.sid}" class="flex-1 btn-p">${done ? "View" : "Open"}</button>${done ? "" : `<button data-act="move" data-sid="${it.sid}" class="flex-1 rounded-xl border border-trim bg-ink font-semibold">Move Day</button>`}</div></div>`;
    };
    const row = (off) => {
      const dt = dateOfOff(off),
        dn = DAYS[off % 7],
        its = items.filter((i) => i.off === off);
      // Games and practices come from the engine settings (spec 04 §4.1).
      const cal = (isGame(dt) ? [{ ty: "Game", m: 0, n: "Game day" }] : [])
        .concat(!isGame(dt) && isPractice(dt) ? [{ ty: "Practice", m: 0, n: "Team practice" }] : []);
      let inner = its.map(card).join("");
      cal.forEach((c) => {
        inner += `<div class="text-xs text-ash px-1"><b class="text-bone">${esc(c.ty)}${c.m ? " · " + c.m + "m" : ""}</b>${c.ty === "Rest" ? "" : " — " + esc(c.n)}</div>`;
      });
      if (!its.length && !cal.length)
        inner = `<div class="text-xs text-ash2 px-1 pt-1">Free day</div>`;
      return `<div class="flex gap-3 rounded-2xl bg-glass border ${dt === t ? "border-gold" : "border-trim"} p-3 mb-2"><div class="w-12 shrink-0 text-center"><div class="text-xs text-ash">${dn}</div><div class="text-2xl font-extrabold ${dt === t ? "text-gold-hi" : ""}">${parse(dt).getDate()}</div></div><div class="flex-1 min-w-0 space-y-2">${inner}</div></div>`;
    };
    for (let k = 0; k < 7; k++) h += row(k);
    const nxt = [...new Set(items.filter((i) => i.off >= 7).map((i) => i.off))].sort(
      (a, b) => a - b,
    );
    if (nxt.length) {
      h += `<h2 class="font-bold mt-4 mb-2">Next week</h2>`;
      nxt.forEach((o) => {
        h += row(o);
      });
    }
    return h;
  }

  /* ---------- PROGRESS ---------- */
  function spark(h) {
    if (h.length < 2) return "";
    const v = h.slice(-12),
      mn = Math.min(...v.map((x) => x.cm)),
      mx = Math.max(...v.map((x) => x.cm)),
      rg = Math.max(mx - mn, 0.5),
      W = 320,
      H = 80,
      p = 10;
    const pts = v.map((x, i) => [
      p + (i * (W - 2 * p)) / (v.length - 1),
      H - p - ((x.cm - mn) / rg) * (H - 2 * p),
    ]);
    return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-20 mt-2"><polyline fill="none" stroke="var(--gold)" stroke-width="3" stroke-linejoin="round" points="${pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ")}"/>${pts.map((q) => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4" fill="var(--gold)"/>`).join("")}</svg>`;
  }
  /* ---------- Road to the dunk (spec 17 §2.4) ----------
     items: {k, t, done, d (date), w (text when there is no date), sid, x (extra), next}. A map, never a gate (spec 15). */
  function roadModel() {
    const p1 = S.phase === "Phase 1",
      js = jumpSummary(),
      roll = rollPlan(),
      ts = S.tests.slice().sort((a, b) => (a.d < b.d ? -1 : 1)),
      best = bestTouch(),
      has = (x, f) => (runDef(x.sid) || { ex: [] }).ex.some((e) => f(exInfo(x.sid, e).e)),
      nextTest = roll.find((x) => has(x, (e) => e.test)),
      out = [],
      add = (n, o) => out.push(Object.assign({ n, done: false, d: "", w: "", sid: "", x: "" }, o)),
      open = (r) => (r ? { d: r.eff, sid: r.sid } : {});
    if (ts[0]) add(0, { k: "first", t: "First jump test", done: true, d: ts[0].d, sid: ts[0].at || ts[0].sid });
    else add(0, Object.assign({ k: "first", t: "First jump test" }, open(nextTest)));
    for (let n = 2; n <= 5; n++) {
      let wk = 1;
      while (wk < 8 && !weekSessions("Phase 1", wk).some((x) => stageCapOf(x.sid) >= n)) wk++;
      add(wk * 10 + 1, { k: "st" + n, t: STAGES[n], done: S.stage.plant >= n, w: p1 && S.week < wk ? "Week " + wk : "1 clean workout" });
    }
    [4, 8].forEach((w) => {
      const rec = ts.filter((x) => x.wk === w && !x.kind).pop(),
        it = weekSessions("Phase 1", w).find((x) => testDrill(x.sid)),
        t = "Week " + w + " retest";
      if (rec) {
        const g = r1(rec.appTouch - ts[0].appTouch);
        if (rec !== ts[0]) add(w * 10 + 5, { k: "w" + w, t, done: true, d: rec.d, sid: rec.at || rec.sid, x: (g > 0 ? "+" : "") + g + " cm" });
      } else if (p1 && it && !S.done[it.sid]) add(w * 10 + 5, Object.assign({ k: "w" + w, t }, open(roll.find((x) => x.sid === it.sid))));
      else if (p1 && ts[0] && (owedTest() || {}).wk === w) add(w * 10 + 5, Object.assign({ k: "w" + w, t }, open(nextTest)));
    });
    const mx = S.touches.map((x) => x.d).sort()[0] || "";
    if (mx) add(75, { k: "max", t: "First max touches", done: true, d: mx });
    else if (p1) add(75, Object.assign({ k: "max", t: "First max touches" }, open(roll.find((x) => x.phase === "Phase 1" && has(x, (e) => e.max)))));
    else {
      let w = S.week;
      while (!isMaxWeek(w) && w < S.week + 3) w++;
      add(75, { k: "max", t: "First max touches", w: "Season week " + w, sid: "P2-W" + w + "-Micro_A" });
    }
    if (!p1 && ts[0]) {
      let w = S.week;
      while (w < S.week + 9 && (!monthlyDue("P2-W" + w + "-Micro_A") || S.done["P2-W" + w + "-Micro_A"])) w++;
      const sid = "P2-W" + w + "-Micro_A",
        r = roll.find((x) => x.sid === sid);
      add(86, { k: "month", t: "Monthly jump check", d: r ? r.eff : "", w: "Season week " + w, sid });
    }
    // Long-term heights, highest first: their own card, never `next`, never a predicted date (spec 19 §1).
    const marks = MARKS.map((m) => {
      const hit = S.tests.map((x) => [x.d, x.appTouch]).concat(S.touches.map((x) => [x.d, x.cm])).filter((x) => x[1] >= m.cm).map((x) => x[0]).sort()[0];
      return { k: "cm" + m.cm, t: m.t, cm: m.cm, done: !!hit, d: hit || "" };
    }).sort((a, b) => b.cm - a.cm);
    out.sort((a, b) => a.n - b.n);
    const nx = out.find((x) => !x.done);
    if (nx) nx.next = true;
    out.forEach((x) => { if (/^st/.test(x.k) && !x.next && x.w === "1 clean workout") x.w = "after that"; });
    return { goal: DUNK_CM, now: best, start: ts[0] ? ts[0].appTouch : null, since: ts[0] ? ts[0].d : "", gained: ts[0] ? r1(best - ts[0].appTouch) : 0, gap: js ? js.gap : null, items: out, marks };
  }
  function roadHTML() {
    const m = roadModel(),
      p = m.now == null ? 0 : m.start == null || m.start >= m.goal ? (m.now >= m.goal ? 100 : 0) : Math.max(0, Math.min(100, (100 * (m.now - m.start)) / (m.goal - m.start))),
      line =
        m.now == null
          ? "Your first jump test sets your start."
          : [m.start == null ? "" : "Started at " + m.start, m.gained > 0 ? `<b>${m.gained} cm closer</b> since ${dm(m.since)}` : "", m.gap > 0 ? r1(m.gap) + " cm to go" : "<b>Goal reached!</b>"].filter(Boolean).map((x) => `<span>${x}</span>`).join(" · "),
      rows = m.items
        .map((x) => {
          const when = x.done ? [x.x, x.d ? dm(x.d) : ""].filter(Boolean).join(" · ") : x.d ? (diffDays(today(), x.d) <= 0 ? "today" : (diffDays(today(), x.d) > 7 ? "about " : "") + (diffDays(today(), x.d) > 7 ? dm(x.d) : fmt(x.d))) : x.w,
            b = `<span class="rd-m">${x.done ? ic("check", 14) : ""}</span><span class="rd-t">${esc(x.t)}</span><span class="rd-w tnum">${x.next ? `<b>Next</b> · ` : ""}${esc(when)}</span>${x.sid ? ic("next", 12) : ""}`,
            c = `rd-i${x.done ? " rd-on" : x.next ? " rd-nx" : ""}`;
          return `<li>${x.sid ? `<button data-act="open" data-sid="${x.sid}" class="${c}">${b}</button>` : `<div class="${c}">${b}</div>`}</li>`;
        })
        .join("");
    return `<section class="rd"><div class="pl-a-top"><span class="pl-eb">Road to the dunk</span><span class="pl-badge">${S.phase === "Phase 2" ? "Season week " + S.week : "Week " + S.week + " of 8"}</span></div><div class="rd-h"><span class="rd-now tnum">${m.now == null ? "No test yet" : "Touch " + m.now + " cm"}</span><span class="rd-goal tnum">Goal ${m.goal} cm</span></div><div class="meter" role="img" aria-label="${Math.round(p)}% of the way from your first test to ${m.goal} cm"><i style="width:${m.now == null ? 0 : Math.max(3, p).toFixed(1)}%"></i></div><p class="rd-l">${line}</p><ul class="rd-list">${rows}</ul></section>`;
  }
  /* ---------- Ultimate milestones (spec 19 §1): a ladder of heights, dunk on top. Nothing on it is tappable. ---------- */
  function milestonesHTML() {
    const { marks, now } = roadModel(),
      rows = marks
        .map((x, i) => `<li class="ms-i${i ? "" : " ms-top-i"}${x.done ? " ms-on" : ""}"><span class="ms-m">${x.done ? ic("check", 14) : i ? "" : ic("rim", 14)}</span><span class="ms-t">${esc(x.t)}</span>${x.done ? `<span class="ms-d tnum">${dm(x.d)}</span>` : ""}<span class="ms-cm tnum"><b>${x.cm}</b> cm</span></li>`)
        .join("");
    return `<section class="ms" aria-label="Ultimate milestones"><div class="ms-top"><span class="pl-eb">Ultimate milestones</span><span class="ms-tag">By height · no date</span></div><p class="ms-l">Touch heights to climb towards. They come when your jump gets there, not on a set week.</p><ul class="ms-list">${rows}<li class="ms-i ms-you"><span class="ms-m"></span><span class="ms-t">Your best touch</span><span class="ms-d tnum">${now == null ? "after your first test" : now + " cm"}</span></li></ul></section>`;
  }
  // Every test, newest first, with the change since Weeks 1 and 4 (inside "All tests and moves").
  function testHist() {
    const js = jumpSummary();
    if (!js || !S.tests.length) return "";
    const sg = (x) => (x > 0 ? "+" : "") + x;
    return `<div class="mh"><b>Jump tests</b>${js.deltas.map((x) => `<p class="text-xs text-bone2 mt-1">Since Week ${x.wk}: standing jump ${sg(x.stand)} cm · approach jump ${sg(x.app)} cm</p>`).join("")}<div class="mh-list text-xs text-ash">${S.tests
      .slice()
      .sort((a, b) => (a.d < b.d ? 1 : -1))
      .map((x) => `<div>${fmt(x.d)} · touch ${x.appTouch} · reach ${x.reach} · standing jump ${r1(x.standTouch - x.reach)} · approach jump ${r1(x.appTouch - x.reach)} cm</div>`)
      .join("")}</div></div>`;
  }
  function heightCard() {
    const hs = S.heights.slice().sort((a, b) => (a.d < b.d ? -1 : 1)),
      last = hs[hs.length - 1],
      due = !last || diffDays(last.d, today()) >= 30;
    let h = `<section class="glass p-3 mb-3"><h2 class="h2">Height tracker</h2><p class="text-xs text-ash">Measure once a month, same time of day, shoes off.</p>`;
    if (due)
      h += `<div class="rounded-xl bg-glass2 text-sm px-3 py-2 mt-2">${last ? "Time for this month’s measurement." : "Log your height to see how you grow."}</div>`;
    h += `<div class="flex gap-2 mt-3"><input id="hcm" type="number" step="0.1" min="100" max="230" inputmode="decimal" placeholder="cm" class="min-w-0 w-24 rounded-xl bg-ink border border-trim text-center font-semibold" style="height:48px"><input id="hdate" type="date" value="${today()}" max="${today()}" class="min-w-0 flex-1 rounded-xl bg-ink border border-trim px-2" style="height:48px"><button data-act="hadd" class="btn-p px-4">Add</button></div>`;
    h += spark(hs);
    if (hs.length)
      h += `<div class="mt-2 divide-y divide-trim">${hs
        .slice()
        .reverse()
        .map((x, i, a) => {
          const prev = a[i + 1];
          const g = prev ? Math.round((x.cm - prev.cm) * 10) / 10 : null;
          return `<div class="flex items-center justify-between py-1"><span class="text-sm">${fmt(x.d)} · <b>${x.cm} cm</b>${g !== null ? ` <span class="text-ash text-xs">${g > 0 ? "+" : ""}${g}</span>` : ""}</span><button data-act="hdel" data-d="${x.d}" class="text-ash px-3" aria-label="Delete">${ic("close", 16)}</button></div>`;
        })
        .join("")}</div>`;
    return h + `</section>`;
  }
  // Recovery (spec 14 §5.3, D3): one row on Me; the tips open in a sheet, in plain words. No body weight asked.
  function recoveryCard() {
    return `<button data-act="recov" class="me-row">${ic("info", 18)}<span><b>Recovery tips</b><span>Food, sleep and how hard to lift</span></span>${ic("next", 16)}</button><p class="text-center text-xs text-ash2 mb-2">${totalContacts()} jumps logged · ${streak()} sessions in a row</p>`;
  }
  function recoverySheet() {
    const sleep = (activeData().guardrails.find((g) => g.c === "Recovery" && /sleep/i.test(g.t)) || {}).a || "Aim for 8.5–9.5 hours of sleep a night.",
      row = (t, a) => `<div class="py-2 border-t border-trim first:border-0"><div class="text-sm font-semibold">${esc(t)}</div><div class="text-sm text-bone2">${esc(a)}</div></div>`;
    return `<div class="sh-h"><div><div class="eyebrow">Me</div><h2 class="sh-t">Recovery tips</h2></div><button data-act="close" class="sh-x" aria-label="Close">${ic("close", 20)}</button></div>${row("Food", "Have some protein at every meal and snack: eggs, milk, yoghurt, meat, fish or beans.")}${row("Sleep", sleep)}${row("Strength sets", "Stop each set with 2 or 3 reps left in the tank and your back straight. When every set reaches the top of the rep range, add 2 to 4 kg next time.")}`;
  }

  /* ---------- SETTINGS ---------- */
  const profBtn = (act, p, on, sub) =>
    `<button data-act="${act}" data-p="${p}" class="w-full rounded-xl border px-3 py-2 ${on ? "opt-on" : "bg-ink border-trim"}" style="text-align:left;min-height:48px"><div class="font-bold">${p === "adult" ? "Adult / Masters" : "Youth (growing)"}${on ? " " + ic("check", 14) : ""}</div><div class="text-xs ${on ? "text-bone2" : "text-ash"}">${sub}</div></button>`;
  // Me (spec 10 §9): who's training, then the games summary card.
  function whoCard() {
    return `<section class="rounded-2xl bg-glass border border-trim p-3 mb-3"><h2 class="font-bold mb-2">Who's training?</h2><div class="grid grid-cols-2 gap-2">${profBtn("setprof", "youth", prof() === "youth", "≈13, still growing")}${profBtn("setprof", "adult", prof() === "adult", "Plays weekly games")}</div></section>`;
  }
  function gamesCard() {
    const st = S.settings,
      t = today(),
      one = st.gameDates.filter((x) => x >= t).length,
      bye = st.noGame.filter((x) => x >= t).length,
      sum =
        (st.games.length ? "Games " + st.games.join(", ") : "No games set") +
        " · " +
        (st.practices.length ? "Practice " + st.practices.join(", ") : "No practices set"),
      extra = [one ? one + " one-off game" + (one > 1 ? "s" : "") : "", bye ? bye + " bye" + (bye > 1 ? "s" : "") : ""].filter(Boolean).join(" · ");
    return `<section class="me-games rounded-2xl bg-glass border border-trim p-3 mb-3"><div class="flex items-center justify-between gap-2"><div class="min-w-0"><h2 class="font-bold">Games &amp; practices</h2><p class="text-sm text-bone2">${esc(sum)}</p>${extra ? `<p class="text-xs text-ash">${esc(extra)}</p>` : ""}</div><button data-act="games" class="btn-s">Edit</button></div></section>`;
  }
  const sessLab = (sid) => {
    const d = defOf(sid);
    return d ? (d.phase === "Phase 1" ? d.block + " Wk " + d.week + " " + d.day : d.title + " · Wk " + seasonWk(sid)) : sid;
  };
  // Me → History by movement (spec 13 §6): last done, bests per variant, then the sessions with the variant done.
  // Plan → Your lifts (spec 17 §2.4, D3): one line per lift, first weight → latest; everything else logged in one collapsed row.
  function liftsCard() {
    const lf = liftLines(),
      rows = Object.keys(MOVES)
      .map((mv) => ({ mv, b: bestOf(mv) }))
      .filter((x) => x.b.rows);
    const vlab = (mv, vr) => {
      const v = moveVr(mv, vr);
      return (v && v.l) || MOVES[mv].n;
    };
    const best = (mv, b) =>
      b.vr
        .map((v) => {
          const p = [];
          if (v.cm) p.push(v.cm + " cm touch");
          if (v.kg) p.push(v.kg + " kg");
          if (v.sec) p.push(v.sec + " s hold");
          if (v.contacts) p.push(v.contacts + " jumps");
          return p.length ? vlab(mv, v.vr) + ": " + p.join(", ") : "";
        })
        .filter(Boolean)
        .join(" · ");
    const one = (x) => {
      const ln = lf.find((l) => l.mv === x.mv),
        h = historyOf(x.mv).slice(0, 8),
        bt = best(x.mv, x.b);
      return `<details class="mh"><summary class="mh-s"><b>${esc(ln ? ln.n : x.b.vr.length === 1 ? (MOVES[x.mv].vr[x.b.vr[0].vr] || {}).s || MOVES[x.mv].n : MOVES[x.mv].n)}</b><span class="${ln ? "mh-kg tnum" : "text-xs text-ash"}">${ln ? liftTxt(ln) : x.b.rows + " logged · last " + fmt(x.b.last)}</span>${ic("down", 16)}</summary>${bt ? `<p class="text-xs text-bone2 mt-1">${esc(bt)}</p>` : ""}<div class="mh-list">${h
        .map((r) => `<button data-act="open" data-sid="${r.sid}" class="mh-b text-xs text-ash">${fmt(r.d)} · ${esc(sessLab(r.sid))} · ${esc(vlab(x.mv, r.vr))}${r.kg.length ? " · " + Math.max(...r.kg) + " kg" : ""}${r.contacts ? " · " + r.contacts + " jumps" : ""}</button>`)
        .join("")}</div></details>`;
    };
    if (!rows.length) return "";
    const up = rows.filter((x) => lf.some((l) => l.mv === x.mv)),
      rest = rows.filter((x) => !up.includes(x)),
      tests = testHist();
    return `<section class="lf glass">${up.length ? `<h2 class="pl-sec-h">Your lifts</h2><div class="divide-y divide-trim">${up.map(one).join("")}</div>` : ""}${rest.length || tests ? `<details class="lf-more"><summary>All tests and moves ${ic("down", 16)}</summary>${tests}<div class="divide-y divide-trim">${rest.map(one).join("")}</div></details>` : ""}</section>`;
  }
  const dm = (d) => parse(d).toLocaleDateString("en-AU", { day: "numeric", month: "short" });
  const liftTxt = (l) => (l.n1 > 1 ? `${l.from} → <b>${l.to} kg</b> since ${dm(l.since)}` : `<b>${l.to} kg</b> · ${dm(l.since)}`);
  // First and latest weight per lift, same variant only: a trap bar and a dumbbell don't compare.
  function liftLines() {
    return Object.keys(MOVES)
      .map((mv) => {
        const h = historyOf(mv).filter((x) => x.kg.length),
          a = h.filter((x) => x.vr === h[0].vr);
        if (!a.length) return null;
        const v = MOVES[mv].vr[a[0].vr] || {},
          z = a[a.length - 1];
        return { mv, n: v.s || MOVES[mv].s || MOVES[mv].n, from: Math.max(...z.kg), to: Math.max(...a[0].kg), since: z.d, n1: a.length };
      })
      .filter(Boolean);
  }
  /* ---------- VIDEO LIBRARY (spec 08 §7) ---------- */
  // The list is for watching; a video page can also start the workout that has the move (spec 15 §4). Search + filters stay in memory (ui.lib), never in storage.
  const LIB_GROUPS = ["ql", "mg", "eq", "type", "mp", "where"];
  const libUi = () =>
    (ui.lib = ui.lib || { q: "", f: { ql: [], mg: [], eq: [], type: [], mp: [], where: [] }, mine: false, wk: 0, ent: "", vk: 0, y: 0 });
  const libLab = (g, v) =>
    g === "ql" ? QUAL[v].n : g === "mg" ? MG[v] : g === "eq" ? (v === "none" ? "No equipment" : EQ[v]) : g === "mp" ? "P" + v + " " + MP[v].n : v;
  const libVals = (g) =>
    g === "ql" ? Object.keys(QUAL) : g === "mg" ? Object.keys(MG) : g === "eq" ? ["none", ...Object.keys(EQ)] : g === "type" ? LIB_TYPES : g === "mp" ? Object.keys(MP) : LIB_WHERE;
  // The filter sheet's groups (spec 14 §5.2, D2). Quality stays a filter (Plan meters open it) but is not in the sheet.
  const LIB_SHEET = ["type", "eq"];
  const LIB_GN = { ql: "Quality", mg: "Muscle", eq: "Equipment", type: "Type", mp: "Fixes", where: "Where" };
  const eqTxt = (e) => (e.eq.length ? e.eq.map((x) => EQ[x]).join(", ") : "No equipment");
  // exercise names in the athlete's current program week (profile + alternation applied)
  function thisWeekNames() {
    const out = new Set();
    weekSessions(S.phase, S.week).forEach((it) =>
      it.def.ex.forEach((e) => {
        const p = withAlt(it.sid, withProfile(e));
        if (p && !p.off) out.add(p.n);
      }),
    );
    return out;
  }
  // the list after search, filters and the toggles; skip = one group to leave out (filter-sheet counts)
  function libList(skip) {
    const L = libUi(),
      f = {};
    LIB_GROUPS.forEach((g) => g !== skip && (f[g] = L.f[g]));
    f.mine = L.mine;
    f.wk = L.wk;
    return libFilter(libSearch(L.q, libIndex()), f);
  }
  const libActive = () => LIB_GROUPS.reduce((a, g) => a + libUi().f[g].length, 0) + (libUi().wk ? 1 : 0);
  function libRow(e, tw) {
    const sub = [e.type, eqTxt(e)];
    return `<button data-act="libopen" data-n="${esc(e.name)}" class="lib-row">${thumb(e)}<span class="lib-rb"><b>${esc(e.short)}</b><span>${esc(sub.join(" · "))}</span></span><span class="lib-rt">${e.ids.some((x) => x.lab === "Explainer") ? '<em class="lib-badge">Explainer</em>' : ""}${tw.size && !tw.has(e.name) ? '<em class="lib-nwk">Not this week</em>' : ""}${ic("next", 14)}</span></button>`;
  }
  function libResults() {
    const L = libUi(),
      list = libList(),
      tw = thisWeekNames();
    if (!list.length)
      return `<div class="lib-empty"><p>No video matches${L.q.trim() ? ` “${esc(L.q.trim())}”` : " these filters"}.</p><button data-act="libclear" class="btn-s">Clear filters</button></div>`;
    if (L.q.trim()) return `<div class="lib-list">${list.map((e) => libRow(e, tw)).join("")}</div>`;
    return Object.keys(QUAL)
      .map((q) => {
        const xs = list.filter((e) => e.ql === q);
        return xs.length
          ? `<section class="lib-sec"><div class="lib-sh">${ic(q, 18)}<b>${esc(QUAL[q].n)}</b><span>${esc(QUAL[q].court)}</span></div><div class="lib-list">${xs.map((e) => libRow(e, tw)).join("")}</div></section>`
          : "";
      })
      .join("");
  }
  const libCount = () => {
    const n = libList().length;
    return n + (n === 1 ? " video" : " videos");
  };
  function viewLibrary() {
    const L = libUi(),
      act = libActive(),
      chips = [];
    LIB_GROUPS.forEach((g) => L.f[g].forEach((v) => chips.push(`<button data-act="libtog" data-g="${g}" data-v="${esc(v)}" class="lib-on">${esc(libLab(g, v))} ${ic("close", 12)}</button>`)));
    if (L.wk) chips.push(`<button data-act="libwk" class="lib-on">Week ${L.wk} ${ic("close", 12)}</button>`);
    const off = navigator.onLine === false ? `<span class="lib-off">Offline · guides only</span>` : "";
    return `${banHTML("hero_welcome", "ban-pl ban-lib", `<h1 class="pl-h1">Video Library</h1>`)}<p class="lib-sub"><span id="libN" class="tnum">${libCount()}</span>${off}</p><div class="lib-search">${ic("search", 18)}<input id="libQ" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search drills, muscles, gear" value="${esc(L.q)}" aria-label="Search videos"><button data-act="libqclr" class="lib-x" aria-label="Clear search">${ic("close", 16)}</button></div><div class="lib-chips"><button data-act="libfilters" class="lib-chip">${ic("filter", 14)}Filters${act ? ` (${act})` : ""}</button><button data-act="libmine" class="lib-chip${L.mine ? " lib-chip-on" : ""}" aria-pressed="${L.mine}">In my program</button></div>${chips.length ? `<div class="lib-act">${chips.join("")}<button data-act="libclear" class="lnk">Clear all</button></div>` : ""}<div id="libRes">${libResults()}</div>`;
  }
  function libFilterSheet() {
    const L = libUi();
    const groups = LIB_SHEET.map((g) => {
      const base = libList(g);
      const vals = libVals(g)
        .map((v) => {
          const n = libFilter(base, { [g]: [v] }).length,
            on = L.f[g].includes(v);
          return !n && !on ? "" : `<button data-act="libtog" data-g="${g}" data-v="${esc(v)}" class="lib-chip${on ? " lib-chip-on" : ""}" aria-pressed="${on}">${esc(libLab(g, v))}<i class="tnum">${n}</i></button>`;
        })
        .join("");
      return `<h3 class="h3 mt-3">${LIB_GN[g]}</h3><div class="lib-fg">${vals}</div>`;
    }).join("");
    return `<div class="sh-h"><div><div class="eyebrow">Video Library</div><h2 class="sh-t">Filters</h2></div><button data-act="close" class="sh-x" aria-label="Close">${ic("close", 20)}</button></div>${groups}<div class="lib-fbar"><button data-act="libclear" class="btn-s">Clear all</button><button data-act="close" class="btn-p lib-show">Show ${libCount()}</button></div>`;
  }
  const DAY_IX = (d) => DAYS.indexOf(d);
  function libSessRows(e) {
    const P1 = e.sessions.filter((x) => x.phase === "Phase 1").sort((a, b) => a.week - b.week || DAY_IX(a.day) - DAY_IX(b.day)),
      P2 = e.sessions.filter((x) => x.phase === "Phase 2"),
      rows = P1.map((x) => `<button data-act="open" data-sid="${x.sid}" class="lib-srow"><b>Week ${x.week} · ${esc(x.day)}</b><span>${esc(x.title)}</span>${ic("next", 14)}</button>`).concat(
        P2.map((x) => `<button data-act="open" data-sid="${sidOf({ phase: "Phase 2", key: x.sid }, S.phase === "Phase 2" ? S.week : 1)}" class="lib-srow"><b>In-season · ${esc(x.sid.replace("P2-", "").replace("_", " "))}</b><span>${esc(x.title)}</span>${ic("next", 14)}</button>`),
      );
    const more = rows.length > 6 ? `<p class="text-xs text-ash lib-more">+ ${rows.length - 6} more</p>` : "";
    return `<div class="lib-sess">${rows.slice(0, 6).join("")}</div>${more}`;
  }
  // The Modify lines this movement carries in the athlete's next workout (spec 14 §5.1).
  function libNowMods(e) {
    const it = curItems().find((x) => !S.done[x.sid]) || curItems()[0];
    if (!it) return [];
    const def = runDef(it.sid),
      ex = (def.ex || []).find((x) => x.mv === e.mv);
    return ex ? exInfo(it.sid, ex).mods || [] : [];
  }
  // The workout that starts from a video page: the next planned one with this move, else the first in the program.
  function libGo(e) {
    const at = (sid) => runDef(sid).ex.findIndex((x) => { const i = exInfo(sid, x); return !i.skip && i.mv === e.mv; }),
      sids = rollPlan().map((x) => x.sid).concat(e.sessions.map((x) => sidOf({ phase: x.phase, key: x.sid }, S.phase === "Phase 2" ? S.week : 1)));
    for (const sid of sids) {
      const j = at(sid);
      if (j >= 0) return { sid, j, title: defOf(sid).title };
    }
    return null;
  }
  function viewLibEntry() {
    const L = libUi(),
      all = libIndex(),
      e = all.find((x) => x.name === L.ent);
    if (!e) {
      ui.view = "library";
      return viewLibrary();
    }
    const vs = videoSlot(e.ids, L.vk, e, e.short, "libvid", ""),
      gid = vs.id && !isExpl(vs.id) ? vs.id : (e.ids.find((x) => !isExpl(x.id)) || {}).id,
      g = (gid && DEMO_MAP[gid]) || {},
      online = navigator.onLine !== false,
      yt = vs.id && online ? `<a href="${esc(DEMO_MAP[vs.id].u)}" target="_blank" rel="noopener" class="yt-open">Open in YouTube ${ic("ext", 14)}</a>` : "";
    const chips = [chip(esc(e.type))];
    if (e.foot.length) chips.push(chip(e.foot.map((f) => f + "-foot").join(" / ")));
    chips.push(chip(esc(eqTxt(e))));
    if (e.adultOnly) chips.push(chip("Adults", "bg-gold/20 text-gold-hi"));
    // spec 14 §5.1: only the Modify line that applies to this athlete's next workout shows up front;
    // every other version, the setup, the progression and the reference lists sit in one toggle.
    const modRow = (m) => `<p class="g-row g-mod"><b>Modify · ${esc(m.why)}</b>${esc(m.t)}</p>`,
      nowMods = libNowMods(e),
      nowKeys = new Set(nowMods.map((m) => m.why + "|" + m.t)),
      otherMods = e.mds.filter((m) => !nowKeys.has(m.why + "|" + m.t));
    const steps = g.r ? stepsOf(g.r) : [];
    const guide =
      nowMods.map(modRow).join("") +
      (steps.length ? `<ol class="gsteps">${steps.map((t, n) => `<li><span>${n + 1}</span>${esc(t)}</li>`).join("")}</ol>` : "") +
      (g.k ? `<p class="g-row g-key"><b>Key cue</b>${esc(g.k)}</p>` : "") +
      (g.x ? `<p class="g-row g-not"><b>Avoid</b>${esc(g.x)}</p>` : "");
    const go = libGo(e);
    const fixes = e.mp.length && e.mp.length < Object.keys(MP).length
      ? `<h3 class="h3 mt-3">Fixes</h3><ul class="lib-mp">${e.mp.map((n) => `<li><b>P${n} ${esc(MP[n].n)}</b><span>${esc(MP[n].t)}</span></li>`).join("")}</ul>`
      : "";
    let inProg;
    if (e.sessions.length) inProg = libSessRows(e);
    else inProg = `<p class="text-sm text-ash">Not in your program right now.</p>`;
    const qk = QUAL[e.ql] ? e.ql : "";
    return `<div id="libHead"><button data-act="libback" class="lnk mb-2">${ic("back", 14)} Video Library</button></div><div id="pv" class="pv" data-k="${esc(e.name + "|" + vs.key)}">${vs.slot}${vs.tabs}${yt}</div><div id="libBody" class="lib-body">${qk ? `<div class="pl-q">${ic(qk, 14)}<span>${esc(QUAL[qk].n)}</span></div>` : ""}<h1 class="h1 lib-t">${esc(e.short)}</h1><div class="flex flex-wrap gap-1.5 mb-2">${chips.join("")}</div>${go ? `<button data-act="begin" data-sid="${go.sid}" data-j="${go.j}" class="cta mb-3">START · ${esc(go.title)}</button>` : ""}<p class="lib-why">${esc(e.why)}</p>${guide ? `<div class="lib-guide">${guide}</div>` : ""}<details class="lib-more-d"><summary>More about this move</summary>${otherMods.length || g.set || g.nx ? `<div class="lib-guide">${otherMods.map(modRow).join("")}${g.set ? `<p class="g-row"><b>Setup</b>${esc(g.set)}</p>` : ""}${g.nx ? `<p class="g-row g-nx"><b>Next</b>${esc(g.nx)}</p>` : ""}</div>` : ""}<h3 class="h3 mt-3">Works</h3><div class="pills">${e.mg.map((m) => `<span class="pill">${esc(MG[m])}</span>`).join("")}</div>${fixes}<h3 class="h3 mt-3">In your program</h3>${inProg}</details></div>`;
  }

  function viewSettings() {
    const maxW = S.phase === "Phase 1" ? 8 : 30;
    const weeks = Array.from(
      { length: maxW },
      (_, i) =>
        `<option value="${i + 1}" ${S.week === i + 1 ? "selected" : ""}>Week ${i + 1}</option>`,
    ).join("");
    const sel = "rounded-xl bg-ink border border-trim px-3 font-semibold";
    return (
      banHTML("hero_rest", "ban-pl ban-me", `<h1 class="pl-h1">Me</h1>`) +
      profileCard() +
      whoCard() +
      gamesCard() +
      (prof() === "youth" ? heightCard() : "") +
      recoveryCard() +
      // spec 14 §5.3: tools used rarely sit in one collapsed section.
      `<details class="me-adv"><summary>Advanced</summary>` +
      (S.phase === "Phase 1" ? `<section class="rounded-2xl bg-glass border border-trim p-3 mb-3"><h2 class="font-bold mb-2">Season started early?</h2><button data-act="season" class="w-full rounded-xl bg-glass2 border border-trim font-semibold" style="min-height:44px">Switch to in-season now</button></section>` : "") +
      `<section class="rounded-2xl bg-glass border border-trim p-3 mb-3"><h2 class="font-bold mb-2">Program position</h2><div class="grid grid-cols-2 gap-2"><select id="selPhase" class="${sel}" style="height:48px"><option value="Phase 1" ${S.phase === "Phase 1" ? "selected" : ""}>Phase 1</option><option value="Phase 2" ${S.phase === "Phase 2" ? "selected" : ""}>Phase 2 In-Season</option></select><select id="selWeek" class="${sel}" style="height:48px">${weeks}</select></div><button data-act="setpos" class="mt-2 w-full rounded-xl bg-glass2 border border-trim font-semibold">Jump here (week starts this Monday)</button><p class="text-xs text-ash mt-2">Week runs ${fmt(S.weekStart)} – ${fmt(addDays(S.weekStart, 6))}. Your logged sets are kept.</p></section>` +
      `<section class="rounded-2xl bg-glass border border-trim p-3 mb-3"><h2 class="font-bold mb-2">Backup</h2><div class="grid grid-cols-2 gap-2"><button data-act="export" class="rounded-xl bg-glass2 border border-trim font-bold">Export</button><button data-act="copy" class="rounded-xl bg-glass2 border border-trim font-semibold">Copy</button></div><label class="mt-2 flex items-center justify-center rounded-xl bg-glass2 border border-trim font-semibold" style="min-height:44px">Import file<input id="impFile" type="file" accept="application/json,.json" class="hidden"></label><textarea id="impTxt" rows="3" placeholder="…or paste backup JSON here" class="mt-2 w-full rounded-xl bg-ink border border-trim p-2 text-sm"></textarea><button data-act="import" class="mt-2 w-full rounded-xl bg-glass2 border border-trim font-semibold">Import pasted backup</button></section>` +
      `<section class="rounded-2xl bg-glass border border-pred/40 p-3 mb-3"><button data-act="reset" class="w-full rounded-xl bg-pred/20 text-pred font-bold">Erase all data</button></section><p class="text-center text-xs text-ash2">Data lives on this device (${curKey()}).</p></details>`
    );
  }

  /* ---------- sheets ---------- */
  function openSheet(html, dismiss) {
    const s = $("#sheet");
    // Already open: swap only the panel's content so the panel, backdrop and
    // scroll position stay put (no collapse/flash on toggles).
    const p = !s.classList.contains("hidden") && s.querySelector(".sheet-panel");
    if (p) {
      const bd = s.firstElementChild,
        top = p.scrollTop;
      if (dismiss) bd.setAttribute("data-act", "close");
      else bd.removeAttribute("data-act");
      p.innerHTML = `<div class="grab" aria-hidden="true"></div>${html}`;
      p.scrollTop = top;
      return;
    }
    s.innerHTML = `<div ${dismiss ? 'data-act="close"' : ""} class="absolute inset-0 bg-black/60"></div><div class="sheet-panel dock-b" role="dialog" aria-modal="true"><div class="grab" aria-hidden="true"></div>${html}</div>`;
    s.classList.remove("hidden");
  }
  function closeSheet() {
    $("#sheet").classList.add("hidden");
    $("#sheet")
      .querySelectorAll("iframe")
      .forEach((f) => (f.src = "about:blank"));
    $("#sheet").innerHTML = "";
    ui.move = null;
    ui.sheet = null;
  }
  function moveSheet() {
    const m = ui.move,
      it = curItems().find((x) => x.sid === m.sid);
    if (!it) {
      closeSheet();
      return;
    }
    const t = today(),
      rp = rollPlan().find((x) => x.sid === it.sid),
      cur = rp ? rp.off : offFrom(it, 0, S.overrides[it.sid]);
    const grid = DAYS.map((d, k) => {
      const off = m.w * 7 + k,
        dt = dateOfOff(off),
        past = dt < t,
        sel = m.sel && m.sel.w === m.w && m.sel.d === d,
        isCur = cur === off,
        mk = isGame(dt) ? "Game" : isPractice(dt) ? "Practice" : "";
      return `<button ${past ? "disabled" : ""} data-act="mvday" data-d="${d}" class="rounded-xl border flex flex-col items-center justify-center ${sel ? "bg-gold text-ink border-gold" : isCur ? "border-gold text-gold-hi bg-ink" : "border-trim bg-ink"} ${past ? "opacity-30" : ""}" style="min-height:62px"><span class="text-xs">${d}</span><span class="text-lg font-extrabold leading-none">${parse(dt).getDate()}</span><span class="text-[9px] leading-tight h-3 ${sel ? "text-ink" : "text-ash"}">${mk}</span></button>`;
    }).join("");
    const seg = (w, l) =>
      `<button data-act="mvweek" data-w="${w}" class="flex-1 rounded-lg font-semibold ${m.w === w ? "bg-gold text-ink" : "text-bone2"}">${l}</button>`;
    return `<div class="flex items-center justify-between mb-2"><h2 class="text-lg font-extrabold">Move session</h2><button data-act="close" class="sh-x" aria-label="Close">${ic("close", 20)}</button></div><p class="text-sm text-ash mb-3">${esc(sessTitle(it))} — now on <b class="text-bone">${DAYS[cur % 7]}</b></p><div class="flex gap-1 p-1 rounded-xl bg-ink mb-3">${seg(0, "This week")}${seg(1, "Next week")}</div><div class="grid grid-cols-7 gap-1.5">${grid}</div><button data-act="mvgo" ${m.sel ? "" : "disabled"} class="mt-3 w-full rounded-xl font-extrabold text-lg ${m.sel ? "bg-gold text-ink" : "bg-glass2 text-ash2"}">${m.sel ? "Move to " + m.sel.d + " " + fmt(dateOfOff(m.w * 7 + DAYS.indexOf(m.sel.d))).replace(/^\w+ /, "") : "Pick a day"}</button>${S.overrides[it.sid] ? `<button data-act="mvreset" class="mt-2 w-full rounded-xl border border-trim font-semibold">Back to original day (${it.def.day})</button>` : ""}`;
  }
  // Game days (spec 02 §6.2): weekly chips + the next 3 weeks to add one-off games or byes.
  // Games and practices (spec 02 §6.2, spec 04 §4.1): weekly chips + the next 3 weeks for one-offs / byes.
  function gamesSheet() {
    const t = today(),
      mon = mondayOf(t),
      st = S.settings,
      kind = (ui.sheet && ui.sheet.kind) || "game",
      G = kind === "game",
      weekly = G ? st.games : st.practices,
      on = (dt) => (G ? isGame(dt) : isPractice(dt)),
      lbl = G ? "Game" : "Practice";
    const wk = DAYS.map(
      (d) =>
        `<button data-act="gamewk" data-d="${d}" class="rounded-lg border text-xs font-bold ${weekly.includes(d) ? "bg-gold text-ink border-gold" : "border-trim bg-ink"}" style="min-height:40px">${d}</button>`,
    ).join("");
    const grid = Array.from({ length: 21 }, (_, k) => {
      const dt = addDays(mon, k),
        past = dt < t,
        g = on(dt),
        other = G ? isPractice(dt) : isGame(dt),
        bye = !g && weekly.includes(dayName(dt));
      return `<button ${past ? "disabled" : ""} data-act="gameday" data-dt="${dt}" class="rounded-xl border flex flex-col items-center justify-center ${g ? "bg-gold text-ink border-gold" : dt === t ? "border-gold bg-ink" : "border-trim bg-ink"} ${past ? "opacity-30" : ""}" style="min-height:52px"><span class="text-[10px]">${DAYS[k % 7]}</span><span class="text-lg font-extrabold leading-none">${parse(dt).getDate()}</span><span class="text-[9px] leading-tight h-3">${g ? lbl : bye ? "Bye" : other ? (G ? "Prac" : "Game") : ""}</span></button>`;
    }).join("");
    const seg = (k, l) =>
      `<button data-act="evkind" data-k="${k}" class="flex-1 rounded-lg font-semibold ${kind === k ? "opt-on" : "text-bone2"}" style="min-height:36px">${l}</button>`;
    return `<div class="flex items-center justify-between mb-2"><h2 class="text-lg font-extrabold">Games &amp; practices</h2><button data-act="close" class="sh-x" aria-label="Close">${ic("close", 20)}</button></div><div class="flex gap-1 p-1 rounded-xl bg-ink mb-3">${seg("game", "Games")}${seg("practice", "Practices")}</div><p class="text-sm font-semibold text-bone2 mb-2">1 · ${lbl}s every week</p><div class="grid grid-cols-7 gap-1.5 mb-3">${wk}</div><p class="text-sm font-semibold text-bone2 mb-1">2 · One-offs and byes</p><p class="text-xs text-ash mb-2">Tap a date for a one-off ${lbl.toLowerCase()} or to skip a weekly one.</p><div class="grid grid-cols-7 gap-1.5">${grid}</div><p class="text-xs text-ash mt-3">${G ? "Your sessions move and scale around games: nothing heavy the day before or after." : "Practice days only take a short primer before practice; the day after stays moderate."}</p><button data-act="close" class="cta mt-3">Done</button>`;
  }
  function showMove() {
    ui.sheet = { type: "move" };
    openSheet(moveSheet(), true);
  }
  /* ---------- first open (spec 16): Welcome → Set up your plan → Today ---------- */
  // Answers live in ui.wel until Start. null = not tapped, so a returning athlete's saved choice stays.
  function showWelcome() {
    ui.wel = { step: 1, name: P.name, track: P.name ? P.track : null, profile: null, start: "", games: null, practices: null };
    ui.view = "welcome";
    render();
  }
  const welHero = (img, ht, back, eb, h, sub) =>
    `<header class="wel-hero"><img class="wel-art" src="img/${img}.jpg" width="1200" height="${ht}" alt="">${back ? `<button data-act="welback" class="wel-back" aria-label="Back">${ic("back", 22)}</button>` : ""}<div class="wel-ttl">${eb ? `<span class="td-eb">${eb}</span>` : ""}<h1 class="wel-h1">${h}</h1>${sub ? `<p>${sub}</p>` : ""}</div></header>`;
  function viewWelcome() {
    return ui.wel.step === 2 ? viewSetup() : viewIntro();
  }
  function viewIntro() {
    const row = (k, t, by, line) =>
        `<li class="${k}"><span class="wel-mk">${k.includes("wel-play") ? ic("ball", 24) : ""}</span><div><b>${esc(t)}</b>${by ? `<em>${by}</em>` : ""}<span>${esc(line)}</span></div></li>`,
      wk = weekSessions("Phase 1", 1).map((x, n) => row(n === 1 ? "wel-w wel-dotted" : "wel-w", x.def.title, "Workout " + (n + 1), x.def.sub));
    wk.splice(2, 0, row("wel-play wel-dotted", "You play", "", "Games and practices. Your workouts are planned around them."));
    return (
      `<div class="wel">${welHero("hero_welcome", 1200, false, "", "Welcome to Dunk Plan", "Three workouts a week, about 20 minutes each. The goal: a 10 ft rim.")}` +
      `<div class="wel-b"><p class="wel-lead">You don't need to dunk yet. Start at your level.</p>` +
      `<h2 class="wel-h2">Your first week</h2><ol class="wel-tl">${wk.join("")}</ol>` +
      `<section class="wel-card"><h2 class="wel-h2">In every workout</h2><p class="wel-big">Watch · Do it · Next</p><p>Each exercise has a short video. Do a set, then tap the gold button. The rest timer starts by itself.</p></section>` +
      `<p class="wel-lock">${ic("lock", 22)}<span>No account. Your name, workouts and jump results stay on this phone.</span></p></div>` +
      `<div class="wel-bar"><button data-act="welnext" class="cta">Get started</button></div></div>`
    );
  }
  function viewSetup() {
    const w = ui.wel,
      mon = mondayOf(today()),
      nxt = addDays(mon, 7),
      pr = w.profile || "youth",
      tr = w.track || "basic";
    if (w.start !== mon && w.start !== nxt) w.start = mon;
    const opt = (attrs, on, t, sub) =>
        `<button ${attrs} class="wel-opt ${on ? "opt-on" : ""}" aria-pressed="${on}"><b>${t}${on ? " " + ic("check", 14) : ""}</b><span>${sub}</span></button>`,
      grp = (id, l, body) => `<div class="wel-f" role="group" aria-labelledby="${id}"><h2 id="${id}" class="wel-l">${l}</h2>${body}</div>`,
      days = (k) =>
        `<div class="wel-days">${DAYS.map((d) => {
          const on = (w[k] || []).includes(d);
          return `<button data-act="welday" data-k="${k}" data-d="${d}" class="wel-day ${on ? "opt-on" : ""}" aria-pressed="${on}">${d}</button>`;
        }).join("")}</div>`;
    return (
      `<div class="wel">${welHero("hero_today", 707, true, "About you · 1 min", "Set up your plan", "")}<div class="wel-b">` +
      `<div class="wel-f"><label for="welName" class="wel-l">First name</label><input id="welName" class="wel-in" type="text" maxlength="20" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-describedby="welErr" value="${esc(w.name)}"><p id="welErr" class="wel-err" role="alert">${w.err ? "Enter your first name" : ""}</p></div>` +
      grp("welQ1", "Who's training?", `<div class="wel-2">${opt('data-act="welprof" data-p="youth"', pr === "youth", "Youth", "≈13, still growing")}${opt('data-act="welprof" data-p="adult"', pr === "adult", "Adult / Masters", "Plays weekly games")}</div>`) +
      grp("welQ2", "Your gear", `<div class="wel-2">${["basic", "advanced"].map((t) => opt(`data-act="weltrack" data-t="${t}"`, tr === t, TRACKS[t], TRACKSUB[t])).join("")}</div>`) +
      grp("welQ3", "When does Week 1 start?", `<div class="wel-2">${opt(`data-act="welstart" data-w="${mon}"`, w.start === mon, "This week", "From " + fmt(mon))}${opt(`data-act="welstart" data-w="${nxt}"`, w.start === nxt, "Next week", "From " + fmt(nxt))}</div>`) +
      grp("welQ4", "Practice days <i>optional</i>", days("practices")) +
      grp("welQ5", "Game days <i>optional</i>", days("games")) +
      `<p class="wel-note">Workouts are planned around these. Change them any time in Me.</p>` +
      `<div class="wel-go"><button data-act="start" class="cta">Start</button><button data-act="welskip" class="cta cta-2">Skip. Use the defaults.</button></div></div></div>`
    );
  }

  /* ---------- modals: guide ---------- */
  // The guide's body (Modify · Setup · steps · Key cue · Avoid · Next), shared by the Guide sheet and the Player's
  // "How to do it" panel (spec 12 §2.5, which has no Demo buttons: the video is already on screen).
  function guideBody(i, demoBtns) {
    const gs = guideOf(i),
      multi = gs.length > 1,
      how = i.stage && STAGE_HOW[i.stage] ? `<p class="g-row"><b>Today’s approach</b>${esc(stageTxt(i.stage))}: ${esc(STAGE_HOW[i.stage])}</p>` : "";
    return modsHTML(i, "g-row g-mod") + gs
      .map(
        (g) =>
          `${multi ? `<div class="font-bold text-sm mt-2">${esc(g.id)}</div>` : ""}${g.set ? `<p class="g-row"><b>Setup</b>${esc(g.set)}</p>` : ""}${how}<ol class="gsteps">${g.steps.map((s, n) => `<li><span>${n + 1}</span>${esc(s)}</li>`).join("")}</ol>${g.k ? `<p class="g-row g-key"><b>Key cue</b>${esc(g.k)}</p>` : ""}${g.x ? `<p class="g-row g-not"><b>Avoid</b>${esc(g.x)}</p>` : ""}${g.nx ? `<p class="g-row g-nx"><b>Next</b>${esc(g.nx)}</p>` : ""}${demoBtns && g.url ? `<button data-act="demo" data-k="${gs.indexOf(g)}" class="pbtn mt-2">${ic("play", 14)} Demo${multi ? ": " + esc(g.id) : ""}</button>` : ""}`,
      )
      .join("");
  }
  // How to do it during a workout (spec 14 §5.4): the Modify line, the steps and Avoid. Setup, Next and On court
  // stay on the video page; the cue line on screen already carries the key cue.
  function howSheet() {
    const pl = ui.pl;
    if (!pl) return "";
    const def = runDef(pl.sid),
      i = exInfo(pl.sid, def.ex[pl.idx]),
      gs = guideOf(i),
      multi = gs.length > 1,
      body = gs
        .map((g) => `${multi ? `<div class="font-bold text-sm mt-2">${esc(g.id)}</div>` : ""}<ol class="gsteps">${g.steps.map((t, n) => `<li><span>${n + 1}</span>${esc(t)}</li>`).join("")}</ol>${g.x ? `<p class="g-row g-not"><b>Avoid</b>${esc(g.x)}</p>` : ""}`)
        .join("");
    return `<div class="sh-h"><div><div class="eyebrow">How to do it</div><h2 class="sh-t">${esc(i.label)}</h2></div><button data-act="close" class="sh-x" aria-label="Close">${ic("close", 20)}</button></div>${modsHTML(i, "g-row g-mod")}${body || '<p class="text-sm text-ash">Move smoothly and stop with 2-3 reps left.</p>'}${i.e.ss ? `<p class="text-xs text-ash mt-2">${esc(pairTxt(def, pl.sid, pl.idx))}</p>` : ""}`;
  }
  // The ⋯ menu next to the exercise: how to do it, then every exercise of the workout (spec 15 §5).
  function plMoreSheet() {
    const pl = ui.pl;
    if (!pl) return "";
    const all = runDef(pl.sid).ex.map((x) => exInfo(pl.sid, x)),
      i = all[pl.idx],
      list = all.map((x, k) => `<button data-act="plgo" data-k="${k}" class="sh-mi${k === pl.idx && !pl.wu ? " sh-mi-on" : ""}"${k === pl.idx && !pl.wu ? ' aria-current="step"' : ""}>${firstOpenSet(setsOf(pl.sid, x.e), x.n) < 0 ? ic("check", 18) : `<span class="sh-n tnum">${k + 1}</span>`} ${esc(x.label)} <span class="sh-dose tnum">${esc(brief(x.e, x))}</span></button>`).join(""),
      warm = wuMins(pl.sid) ? `<button data-act="plwu" class="sh-mi${pl.wu ? " sh-mi-on" : ""}">${warmDone(pl.sid) ? ic("check", 18) : ic("rise", 18)} Warm-up <span class="sh-dose tnum">${wuMins(pl.sid)} min</span></button>` : "";
    return `<div class="sh-h"><div><div class="eyebrow">${pl.wu ? "Warm-up" : "Exercise"}</div><h2 class="sh-t">${pl.wu ? "This workout" : esc(i.label)}</h2></div><button data-act="close" class="sh-x" aria-label="Close">${ic("close", 20)}</button></div>${pl.wu ? "" : `<div class="sh-menu"><button data-act="plhow" class="sh-mi">${ic("info", 18)} How to do it</button></div>`}<div class="eyebrow mt-3">Go to</div><div class="sh-menu">${warm}${list}</div>`;
  }
  function guideSheet(sid, o) {
    const def = defOf(sid),
      ex0 = def && def.ex.find((x) => String(x.o) === String(o));
    if (!ex0) return "";
    const i = exInfo(sid, ex0),
      body = guideBody(i, true);
    // "On court" and superset info live here, off the Player (spec 05 §3.6.2); Skip exercise only inside a workout.
    const qk = QUAL[i.e.ql] ? i.e.ql : QUAL[ex0.ql] ? ex0.ql : "",
      court = qk ? `<p class="text-sm text-ash mb-2"><b class="text-bone">On court:</b> ${esc(QUAL[qk].court)}</p>` : "",
      ss = i.e.ss ? `<p class="text-xs text-ash mb-2">Superset ${esc(i.e.g)}: no rest between partners, rest after the round.</p>` : "",
      inPl = ui.view === "player" && ui.pl && !ui.pl.fin && ui.pl.sid === sid,
      skip = inPl
        ? `<button data-act="plskip" class="lnk mt-3">Skip exercise ${ic("next", 14)}</button>`
        : `<button data-act="libopen" data-n="${esc(i.name)}" class="lnk lnk-gold mt-3">${ic("vid", 14)} Open in Video Library ${ic("next", 14)}</button>`;
    return `<div class="flex items-center justify-between mb-2"><h2 class="text-lg font-extrabold leading-tight">${esc(shortN(i.name))}</h2><button data-act="close" class="sh-x" aria-label="Close">${ic("close", 20)}</button></div>${court}${ss}<div class="flex items-center gap-3 mb-2">${thumb(i.e)}<p class="text-sm text-bone">${esc(i.cue)}</p></div><div class="flex flex-wrap gap-1.5 mb-1">${chip("1-rep guide", "bg-gold/20 text-gold-hi")}${tempoOf(i) ? chip(esc(tempoOf(i))) : ""}${i.e.bwd ? chip("Bodyweight mode", "bg-pgreen/20 text-pgreen") : ""}</div>${body || '<p class="text-sm text-ash mt-2">Move smoothly and stop with 2-3 reps left.</p>'}${skip}`;
  }
  function demoSheet(sid, o, k) {
    const def = defOf(sid),
      ex0 = def && def.ex.find((x) => String(x.o) === String(o));
    if (!ex0) return "";
    const i = exInfo(sid, ex0),
      ids = demoIds(i);
    if (!ids.length) return "";
    k = Math.min(Math.max(0, k | 0), ids.length - 1);
    const url = DEMO_MAP[ids[k]].u,
      id = ytId(url);
    const tabs =
      ids.length > 1
        ? `<div class="flex flex-wrap gap-2 mb-2">${ids.map((x, j) => `<button data-act="demok" data-k="${j}" class="pbtn${j === k ? " pbtn-on" : ""}">${esc(isExpl(x) ? "Explainer" : ids.some(isExpl) ? "Demo" : x)}</button>`).join("")}</div>`
        : "";
    let body;
    if (navigator.onLine === false)
      body = `<div class="yt-off"><b>You’re offline</b><span>The video needs internet. The 1-rep guide still works without it.</span><button data-act="guide" class="pbtn">${ic("info", 14)} Open guide</button></div>`;
    else if (!id)
      body = `<div class="yt-off"><b>Video unavailable</b><span>This link can’t be embedded.</span></div>`;
    else
      body = `<div class="yt-wrap"><iframe src="${ytSrc(ids[k], false)}" title="${esc(shortN(i.name))} demo" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture"></iframe></div>`;
    const fileNote =
      location.protocol === "file:"
        ? `<p class="yt-note">YouTube blocks embedded videos on file:// pages. Tap “Open in YouTube” below, or open the app from GitHub Pages or localhost.</p>`
        : "";
    return `<div class="flex items-center justify-between mb-2"><h2 class="text-lg font-extrabold leading-tight">${esc(shortN(i.name))}</h2><button data-act="close" class="sh-x" aria-label="Close">${ic("close", 20)}</button></div>${tabs}${fileNote}${body}${navigator.onLine === false ? "" : `<a href="${esc(url)}" target="_blank" rel="noopener" class="yt-open">Open in YouTube ${ic("ext", 14)}</a>`}`;
  }
  function drawSheet() {
    const s = ui.sheet;
    if (!s) return;
    if (s.type === "move") openSheet(moveSheet(), true);
    else if (s.type === "games") openSheet(gamesSheet(), true);
    else if (s.type === "guide") openSheet(guideSheet(s.sid, s.o), true);
    else if (s.type === "demo") openSheet(demoSheet(s.sid, s.o, s.k), true);
    else if (s.type === "libf") openSheet(libFilterSheet(), true);
    else if (s.type === "how") openSheet(howSheet(), true);
    else if (s.type === "recov") openSheet(recoverySheet(), true);
    else if (s.type === "plmore") openSheet(plMoreSheet(), true);
  }

  /* ---------- render ---------- */
  function render(keepScroll) {
    const y = window.scrollY,
      sy = keepScroll && $(".pl-scroll") ? $(".pl-scroll").scrollTop : 0;
    updateMeta();
    const v = ui.view;
    document.body.classList.toggle("is-player", v === "player");
    document.body.classList.toggle("is-wel", v === "welcome");
    document.body.classList.toggle("pl-rest", v === "player" && timerRun() === "rest");
    const html =
      v === "player"
        ? viewPlayer()
        : v === "welcome"
          ? viewWelcome()
        : v === "plan"
          ? viewPlan()
          : v === "planweek"
            ? viewPlanWeek()
          : v === "program"
            ? viewProgram()
            : v === "settings"
              ? viewSettings()
              : v === "library"
                ? viewLibrary()
                : v === "libent"
                  ? viewLibEntry()
                  : viewHome();
    // Player: keep the video playing when only the parts around it change (spec 05 §3.7).
    let kept = false;
    const pv = (v === "player" || v === "libent") && $("#pv");
    if (pv) {
      const tp = document.createElement("template");
      tp.innerHTML = html;
      const nv = tp.content.querySelector("#pv");
      if (nv && nv.dataset.k === pv.dataset.k) {
        (v === "player" ? ["plTop", "plBody", "plBar", "plPause"] : ["libHead", "libBody"]).forEach((id) => {
          const o = $("#" + id),
            n = tp.content.querySelector("#" + id);
          if (o && n) o.replaceWith(n);
        });
        kept = true;
      }
    }
    if (!kept) $("#main").innerHTML = html;
    if (sy && $(".pl-scroll")) $(".pl-scroll").scrollTop = sy;
    // The set to do next is always in view (spec 12 §2.6), unless the How to do it panel is open.
    const cur = v === "player" && ui.pl && !ui.pl.how && $(".srow-cur");
    if (cur) cur.scrollIntoView({ block: "nearest" });
    document.body.classList.toggle("pv-open", v === "player" && !!$("#pv.pv-full"));
    drawNav();
    drawTimer();
    savePos();
    if (ui.sheet && ui.sheet.type !== "demo" && !$("#sheet").classList.contains("hidden"))
      drawSheet();
    window.scrollTo(0, keepScroll ? y : 0);
  }
  const tapGuard = { at: 0 };
  // Esc (or a keyboard back) closes the full-screen video.
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || ui.view !== "player" || !ui.pl || !ui.pl.full) return;
    ui.pl.full = false;
    const pv = $("#pv");
    if (pv) pv.classList.remove("pv-full");
    document.body.classList.remove("pv-open");
  });
  function leavePlayer(view) {
    document.body.classList.remove("pv-open");
    hideToast();
    // A rest keeps counting (spec 14 §5.5); holds stop.
    if (T.end && T.mode === "rest" && ui.pl) T.sid = ui.pl.sid;
    else stopTimer();
    clockStop();
    wakeOff();
    ui.view = view || "home";
    ui.pl = null;
  }
  function saveTest() {
    const pl = ui.pl,
      sid = pl.sid,
      def = runDef(sid),
      ex = exInfo(sid, def.ex[pl.idx]).e,
      v = (id) => ($(id) || {}).value || "";
    const err = recordTest(sid, ex, { reach: v("#tReach"), standTouch: v("#tStand"), appTouch: v("#tApp") });
    if (err) return toast(err);
    hideToast();
    const fixed = testEdit(ex);
    pl.tedit = null;
    const hcm = parseFloat(v("#tHeight"));
    if (ex.monthly && hcm >= 100 && hcm <= 230) {
      S.heights = S.heights.filter((x) => x.d !== today());
      S.heights.push({ d: today(), cm: Math.round(hcm * 10) / 10 });
    }
    stampRun(sid);
    autoDone(sid);
    save();
    if (S.done[sid]) return toFinish();
    // The result stays on screen until Next (spec 17 §2.3).
    if (ex.r && !fixed) startTimer(ex.r, "rest");
    render();
  }
  // End of the workout: stop the clock and timers, show the finish screen.
  function toFinish() {
    const pl = ui.pl;
    ui.focus = pl.sid;
    pl.fin = true;
    pl.paused = false;
    pl.wu = false;
    S.pos = null;
    hideToast();
    stopTimer();
    clockStop();
    wakeOff();
    render();
  }
  // Next exercise with an open set after idx (wrapping), else the finish screen. (The Next button, plfwd, just goes one on.)
  function nextEx() {
    const pl = ui.pl,
      def = runDef(pl.sid),
      N = def.ex.length;
    if (T.mode !== "rest") stopTimer();
    for (let d = 1; d < N; d++) {
      const j = (pl.idx + d) % N;
      if (isOpen(pl.sid, def, j)) {
        pl.idx = j;
        return render();
      }
    }
    toFinish();
  }
  function completeSet() {
    const pl = ui.pl,
      sid = pl.sid,
      def = runDef(sid),
      i = exInfo(sid, def.ex[pl.idx]),
      ex = i.e;
    if (ex.test && (testEdit(ex) || firstOpenSet(setsOf(sid, ex), i.n) >= 0)) return saveTest();
    S.sets[sid] = S.sets[sid] || {};
    const arr = (S.sets[sid][ex.o] = S.sets[sid][ex.o] || []),
      k = firstOpenSet(arr, i.n);
    if (k < 0) return nextEx();
    stopTimer();
    // The weight on screen is the weight logged (spec 17, F6).
    const kg = isLoaded(ex) ? kgFor(sid, ex, k) : "";
    if (kg) {
      const a = ((S.kg[sid] = S.kg[sid] || {})[ex.o] = S.kg[sid][ex.o] || []);
      if (a[k] == null) a[k] = kg;
    }
    arr[k] = isPlyo(ex) ? i.cps : 1;
    autoDone(sid);
    save();
    if (S.done[sid]) return toFinish();
    // Undo of this set for 5 s (spec 12 §4): clears it, returns here, stops the rest it started.
    pl.undo = { sid, o: ex.o, k, idx: pl.idx };
    // Rest is automatic and prescribed (spec 05 §3.6): it starts on every set done, except between superset members.
    if (tapOpen(sid, i) && S.clean[bwKey(sid, ex.o)] === undefined) {
      if (i.rest) startTimer(i.rest, "rest");
      render(true);
      return toast("Last set done: all reps stuck clean?", true);
    }
    const nx = afterSet(sid, def, pl.idx),
      moved = nx.idx !== pl.idx;
    pl.idx = nx.idx;
    if (nx.rest) startTimer(nx.rest, "rest");
    render(true);
    toast("Set " + (k + 1) + " done" + (moved ? " · Next: " + exInfo(sid, def.ex[nx.idx]).label : ""), true);
  }

  /* ---------- backup ---------- */
  const stamp = () => slugOf(P.name) + "_" + P.track + "_dunk_backup_" + today() + ".json";
  async function exportBackup() {
    const txt = JSON.stringify(Object.assign({ athlete: P.name, track: P.track }, S), null, 1),
      file = new File([txt], stamp(), { type: "application/json" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: stamp() });
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = stamp();
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast("Backup exported");
  }
  async function copyBackup() {
    const txt = JSON.stringify(Object.assign({ athlete: P.name, track: P.track }, S));
    try {
      await navigator.clipboard.writeText(txt);
      toast("Backup copied");
    } catch (e) {
      const ta = $("#impTxt");
      if (ta) {
        ta.value = txt;
        ta.select();
        toast("Select all and copy");
      }
    }
  }
  function importText(txt) {
    try {
      const r = JSON.parse(txt);
      if (!r || r.v !== 1 || typeof r !== "object") throw new Error("bad");
      S = normalize(r);
      S.started = true;
      save();
      ui.focus = null;
      ui.day = null;
      toast("Backup imported");
      render();
    } catch (e) {
      toast("Not a valid backup file");
    }
  }

  /* ---------- events ---------- */
  function step(d) {
    const pl = ui.pl,
      def = runDef(pl.sid);
    if (T.mode !== "rest") stopTimer();
    pl.idx = Math.max(0, Math.min(def.ex.length - 1, pl.idx + d));
    render();
  }
  // Swipe Today left / right to step between workout days (spec 11 §5.1).
  let dswipe = null;
  document.addEventListener(
    "touchstart",
    (e) => {
      const t = e.touches[0];
      dswipe = ui.view === "home" && !ui.sheet && e.touches.length === 1 && e.target.closest(".td") ? { x: t.clientX, y: t.clientY } : null;
    },
    { passive: true },
  );
  document.addEventListener(
    "touchend",
    (e) => {
      if (!dswipe || ui.view !== "home") return;
      const t = e.changedTouches[0],
        dx = t.clientX - dswipe.x,
        dy = t.clientY - dswipe.y;
      dswipe = null;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 50) {
        stepDay(dx < 0 ? 1 : -1);
        render();
      }
    },
    { passive: true },
  );
  // Swipe the exercise left / right to move between exercises (replaces Prev / Next, spec 05 §3.6.2).
  let swipe = null;
  document.addEventListener(
    "touchstart",
    (e) => {
      const t = e.touches[0];
      swipe =
        playing() && e.touches.length === 1 && e.target.closest(".pl") && !e.target.closest("input,select,textarea,.pv-full")
          ? { x: t.clientX, y: t.clientY }
          : null;
    },
    { passive: true },
  );
  document.addEventListener(
    "touchend",
    (e) => {
      if (!swipe || !playing()) return;
      const t = e.changedTouches[0],
        dx = t.clientX - swipe.x,
        dy = t.clientY - swipe.y;
      swipe = null;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 50) step(dx < 0 ? 1 : -1);
    },
    { passive: true },
  );
  // Open any session in the Player, on any day and in any order; j = the exercise that was tapped (spec 15 §4).
  // Only the week after a finished one moves the plan on; any other week leaves the plan where it is.
  function begin(sid, j) {
    const it = itemOf(sid);
    if (!it) return;
    if (ui.sheet) closeSheet();
    ui.day = null;
    if (!S.done[sid] && !it.holds && isNextWeek(it)) advanceTo(it.phase, it.week);
    if (timerRun() && !(T.mode === "rest" && T.sid === sid)) stopTimer();
    ui.pl = { sid, idx: 0, fin: false };
    const def = runDef(sid),
      p = !S.done[sid] && S.pos && S.pos.sid === sid ? S.pos : null;
    if (j === "w") ui.pl.wu = true;
    else if (j >= 0) ui.pl.idx = j;
    else if (!S.done[sid]) {
      // Carry on at the exercise that was open, else the first one with sets left; a fresh start warms up first (spec 17).
      const at = p ? def.ex.findIndex((x) => x.o === p.o) : -1;
      ui.pl.idx = at >= 0 && isOpen(sid, def, at) ? at : firstOpenEx(sid, def);
      ui.pl.wu = !!wuMins(sid) && !stats(sid, def).done && !warmDone(sid);
    }
    const left = p ? p.rest - Date.now() : 0;
    ui.view = "player";
    if (!S.done[sid]) {
      clockStart(sid);
      wakeOn();
      unlockAudio();
    }
    if (left > 0 && !timerRun() && !ui.pl.wu) {
      startTimer(left / 1000, "rest"); // the rest that was running when the app closed
      T.total = Math.max(p.tot, left / 1000);
    }
    render();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || b.tagName === "INPUT") return;
    const a = b.dataset.act,
      d = b.dataset;
    // No accidental double-taps (spec 12 §4): the primary button and set rows ignore a tap within 600 ms of the last one.
    if (ui.view === "player" && (b.classList.contains("bar-p") || a === "dot")) {
      const now = Date.now();
      if (now - (tapGuard.at || 0) < 600) return;
      tapGuard.at = now;
    }
    switch (a) {
      case "tab":
        if (ui.view === "player") leavePlayer(d.v);
        if (d.v === "home") ui.day = null;
        ui.view = d.v;
        render();
        break;
      case "day":
        stepDay(+d.k || 0);
        render();
        break;
      case "day0":
        ui.day = null;
        render();
        break;
      case "begin":
        begin(d.sid, d.j === undefined ? -1 : d.j === "w" ? "w" : +d.j);
        break;
      case "plback":
      case "finish": {
        const sid = ui.pl && ui.pl.sid;
        leavePlayer("home");
        if (sid && !S.done[sid]) openDay(sid); // an unfinished workout stays on screen
        render();
        break;
      }
      case "plfwd": // Next: one exercise on, whatever is logged and whether or not a rest is running (spec 15 §5)
        if (ui.pl.wu) {
          warmEnd(true);
          break;
        }
        stopTimer();
        if (ui.pl.idx >= runDef(ui.pl.sid).ex.length - 1) toFinish();
        else {
          ui.pl.idx++;
          render();
        }
        break;
      case "wutog": // spec 17 §2.2: tick or untick one warm-up line
        warmTick(+d.k, true);
        render(true);
        break;
      case "wugo": {
        const w = warmOn(ui.pl.sid) || { on: [] },
          k = warmList().findIndex((_, j) => !w.on[j]);
        if (k >= 0) warmTick(k);
        if (k < 0 || warmList().every((_, j) => S.warm.on[j])) warmEnd();
        else render(true);
        break;
      }
      case "tedit": {
        const pl = ui.pl,
          ex = pl && runDef(pl.sid).ex,
          j = pl ? ex.findIndex((x) => exInfo(pl.sid, x).e.test) : -1;
        if (j < 0) break;
        Object.assign(pl, { fin: false, wu: false, idx: j, tedit: ex[j].o });
        render();
        break;
      }
      case "plwu":
        if (ui.sheet) closeSheet();
        stopTimer();
        ui.pl.wu = true;
        render();
        break;
      case "plset":
        completeSet();
        break;
      case "plundo": {
        const pl = ui.pl,
          u = pl && !pl.fin && pl.undo;
        $("#toast").classList.add("opacity-0");
        if (!u || u.sid !== pl.sid) break;
        const arr = (S.sets[u.sid] || {})[u.o];
        if (arr) arr[u.k] = 0;
        pl.undo = null;
        autoDone(u.sid);
        save();
        stopTimer();
        pl.idx = u.idx;
        render(true);
        toast("Set " + (u.k + 1) + " undone");
        break;
      }
      case "plhow":
        ui.sheet = { type: "how" };
        drawSheet();
        break;
      case "plmore":
        ui.sheet = { type: "plmore" };
        drawSheet();
        break;
      case "recov":
        ui.sheet = { type: "recov" };
        drawSheet();
        break;
      case "plfull": {
        // Our own full-screen view (spec 12 §2.4): the same element, so the video keeps playing.
        const pv = $("#pv");
        ui.pl.full = !ui.pl.full;
        if (pv) pv.classList.toggle("pv-full", ui.pl.full);
        document.body.classList.toggle("pv-open", ui.pl.full);
        break;
      }
      case "plhold": {
        const pl = ui.pl,
          i = exInfo(pl.sid, runDef(pl.sid).ex[pl.idx]);
        T.tgt = Math.max(5, parseInt(i.tgt, 10) || 30);
        startTimer(T.tgt, "hold", i.e.per ? 1 : 0);
        render(true);
        break;
      }
      case "plstop": // ends a hold early: the set still counts
        stopTimer();
        completeSet();
        break;
      case "plskiprest":
        stopTimer();
        render(true);
        break;
      case "plplus":
        if (T.end && T.mode === "rest") {
          T.end += 15000;
          T.total += 15;
          T.tick = 0;
          drawTimer();
          savePos();
        }
        break;
      case "plminus": // never below 1 s left: the rest then ends by itself with its beep
        if (T.end && T.mode === "rest") {
          T.end = Math.max(Date.now() + 1000, T.end - 15000);
          T.total = Math.max(1, T.total - 15);
          T.tick = 0;
          drawTimer();
          savePos();
        }
        break;
      case "plnext":
      case "plskip":
        if (a === "plskip") closeSheet();
        nextEx();
        break;
      case "plend":
        toFinish();
        break;
      case "plvid":
        ui.pl.vk = +d.k;
        render(true);
        break;
      case "plgo":
        if (ui.sheet) closeSheet();
        if (T.mode !== "rest") stopTimer();
        ui.pl.wu = false;
        ui.pl.idx = +d.k;
        render();
        break;
      case "plpause":
        if (!ui.pl || ui.pl.fin || ui.pl.paused) break;
        pauseTimer();
        clockStop();
        wakeOff();
        ui.pl.paused = true;
        render(true);
        break;
      case "plresume":
        ui.pl.paused = false;
        clockStart(ui.pl.sid);
        wakeOn();
        unlockAudio();
        resumeTimer();
        render(true);
        break;
      case "dot": {
        const pl = ui.pl,
          sid = pl.sid,
          i = exInfo(sid, runDef(sid).ex[pl.idx]);
        S.sets[sid] = S.sets[sid] || {};
        const arr = (S.sets[sid][i.e.o] = S.sets[sid][i.e.o] || []),
          k = +d.k;
        arr[k] = arr[k] ? 0 : isPlyo(i.e) ? i.cps : 1;
        autoDone(sid);
        if (S.done[sid]) ui.focus = sid;
        save();
        render(true);
        break;
      }
      case "touch": {
        const def = runDef(d.sid),
          i = def && def.ex.map((x) => exInfo(d.sid, x)).find((x) => x.e.o === d.o);
        if (!i || !i.max) break;
        const err = recordTouch(d.sid, i.e, ($("#touchCm") || {}).value || "");
        if (err) {
          toast(err);
          break;
        }
        save();
        toast("Best touch " + bestTouch() + " cm · goal " + DUNK_CM + " cm");
        render(true);
        break;
      }
      case "clean":
        toast(answerClean(d.sid, d.o, d.y === "1"));
        save();
        render(true);
        break;
      case "cleanall": {
        let m = "";
        openTaps(d.sid, runDef(d.sid)).forEach((i) => (m = answerClean(d.sid, i.e.o, d.y === "1")));
        if (m) toast(m);
        save();
        render(true);
        break;
      }
      case "bw": {
        const pl = ui.pl,
          sid = pl.sid,
          ex0 = runDef(sid).ex[pl.idx];
        if (!bwDef(ex0)) break;
        if (setsOf(sid, ex0).some(Boolean)) {
          toast("Undo this move’s sets to switch");
          break;
        }
        const key = bwKey(sid, ex0.o);
        S.bw[key] = !S.bw[key];
        save();
        render(true);
        toast(S.bw[key] ? "Bodyweight mode on" : "Equipment mode on");
        break;
      }
      case "demo":
      case "demok": {
        const pl = ui.pl;
        if (!pl) break;
        ui.sheet = { type: "demo", sid: pl.sid, o: runDef(pl.sid).ex[pl.idx].o, k: +d.k || 0 };
        drawSheet();
        break;
      }
      case "guide":
        ui.sheet = { type: "guide", sid: ui.pl.sid, o: runDef(ui.pl.sid).ex[ui.pl.idx].o };
        drawSheet();
        break;
      case "planwk":
        ui.view = "planweek";
        ui.wk = +d.w;
        render();
        break;
      case "open": {
        if (ui.sheet) closeSheet();
        openDay(d.sid);
        render();
        break;
      }
      case "unfocus":
        ui.focus = null;
        ui.day = null;
        render();
        break;
      case "move":
        ui.move = { sid: d.sid, w: 0, sel: null };
        showMove();
        break;
      case "mvweek":
        ui.move.w = +d.w;
        showMove();
        break;
      case "mvday":
        ui.move.sel = { w: ui.move.w, d: d.d };
        showMove();
        break;
      case "mvgo": {
        const m = ui.move;
        if (!m || !m.sel) break;
        const it = curItems().find((x) => x.sid === m.sid);
        if (!it) break;
        if (m.sel.d === it.def.day && !m.sel.w) delete S.overrides[m.sid];
        else S.overrides[m.sid] = m.sel.d + (m.sel.w ? "+1w" : "");
        save();
        closeSheet();
        toast("Session moved");
        render(true);
        break;
      }
      case "mvreset":
        delete S.overrides[ui.move.sid];
        save();
        closeSheet();
        toast("Back on original day");
        render(true);
        break;
      case "close":
        closeSheet();
        if (ui.view === "library") render(true);
        break;
      case "libtog": {
        const f = libUi().f[d.g];
        if (!f) break;
        const v = d.g === "mp" ? String(d.v) : d.v,
          j = f.indexOf(v);
        if (j < 0) f.push(v);
        else f.splice(j, 1);
        render(true);
        break;
      }
      case "libmine":
        libUi().mine = !libUi().mine;
        render(true);
        break;
      case "libwk":
        libUi().wk = 0;
        render(true);
        break;
      case "libclear": {
        const L = libUi();
        LIB_GROUPS.forEach((g) => (L.f[g] = []));
        L.mine = false;
        L.wk = 0;
        L.q = "";
        render(true);
        break;
      }
      case "libqclr":
        libUi().q = "";
        render(true);
        if ($("#libQ")) $("#libQ").focus();
        break;
      case "libfilters":
        ui.sheet = { type: "libf" };
        drawSheet();
        break;
      case "libopen": {
        const L = libUi();
        if (ui.sheet) closeSheet();
        if (ui.view === "library") L.y = window.scrollY;
        L.back = ui.view === "player" ? "home" : ui.view;
        L.ent = d.n;
        L.vk = 0;
        if (ui.view === "player") leavePlayer("libent");
        ui.view = "libent";
        render();
        break;
      }
      case "libvid":
        libUi().vk = +d.k;
        render(true);
        break;
      case "libq": {
        const L = libUi();
        LIB_GROUPS.forEach((g) => (L.f[g] = []));
        L.f.ql = [d.v];
        L.q = "";
        L.wk = 0;
        L.mine = false;
        ui.view = "library";
        render();
        break;
      }
      case "libwkgo": {
        const L = libUi();
        if (ui.sheet) closeSheet();
        LIB_GROUPS.forEach((g) => (L.f[g] = []));
        L.q = "";
        L.mine = false;
        L.wk = +d.w;
        ui.view = "library";
        render();
        break;
      }
      case "libback": {
        const L = libUi();
        ui.view = L.back && L.back !== "libent" ? L.back : "library";
        render();
        if (ui.view === "library") window.scrollTo(0, L.y || 0);
        break;
      }
      case "games":
        ui.sheet = { type: "games", kind: "game" };
        drawSheet();
        break;
      case "evkind":
        ui.sheet = { type: "games", kind: d.k === "practice" ? "practice" : "game" };
        drawSheet();
        break;
      case "season":
        switchToSeason();
        ui.focus = null;
        ui.day = null;
        save();
        toast("In-season · Week 1. Speed stage kept.");
        render();
        break;
      case "gamewk": {
        const fk = ui.sheet && ui.sheet.kind === "practice" ? "practices" : "games",
          g = S.settings[fk];
        S.settings[fk] = g.includes(d.d) ? g.filter((x) => x !== d.d) : DAYS.filter((x) => x === d.d || g.includes(x));
        save();
        render(true);
        break;
      }
      case "gameday": {
        if (ui.sheet && ui.sheet.kind === "practice") togglePractice(d.dt);
        else toggleGame(d.dt);
        save();
        render(true);
        break;
      }
      case "setprof":
        if (d.p !== "youth" && d.p !== "adult") break;
        S.settings.profile = d.p;
        save();
        toast(d.p === "adult" ? "Adult / Masters plan" : "Youth plan");
        render(true);
        break;
      case "welnext":
      case "welback":
        ui.wel.step = d.act === "welnext" ? 2 : 1;
        render();
        break;
      case "welprof":
        ui.wel.profile = d.p === "adult" ? "adult" : "youth";
        render(true);
        break;
      case "weltrack":
        ui.wel.track = d.t;
        render(true);
        break;
      case "welstart":
        ui.wel.start = d.w;
        render(true);
        break;
      case "welday": {
        const a = ui.wel[d.k] || [];
        ui.wel[d.k] = a.includes(d.d) ? a.filter((x) => x !== d.d) : a.concat(d.d);
        render(true);
        break;
      }
      case "welskip":
        applyProfile("Athlete", "basic", mondayOf(today()), "youth");
        break;
      case "start": {
        const w = ui.wel,
          nm = cleanName(w.name);
        if (!nm) {
          w.err = true;
          render();
          $("#welName").focus();
          break;
        }
        applyProfile(nm, w.track || savedTrack(nm), w.start, w.profile, w);
        break;
      }
      case "rename":
        renameAthlete($("#setName").value);
        break;
      case "settrack":
        setTrack(d.t);
        break;
      case "nextweek": {
        if (S.phase === "Phase 1" && S.week >= 8) {
          S.phase = "Phase 2";
          S.week = 1;
          seedSeason();
        } else S.week++;
        const nm = addDays(S.weekStart, 7),
          cm = mondayOf(today());
        S.weekStart = nm > cm ? nm : cm;
        ui.focus = null;
        ui.day = null;
        save();
        render();
        break;
      }
      case "setpos": {
        const p = $("#selPhase").value,
          w = +$("#selWeek").value;
        S.phase = p;
        S.week = p === "Phase 1" ? Math.min(8, w) : w;
        if (p === "Phase 2") seedSeason();
        S.weekStart = mondayOf(today());
        ui.focus = null;
        ui.day = null;
        save();
        toast("Position updated");
        render();
        break;
      }
      case "hadd": {
        const cm = parseFloat($("#hcm").value),
          dt = $("#hdate").value;
        if (!(cm >= 100 && cm <= 230) || !/^\d{4}-\d{2}-\d{2}$/.test(dt)) {
          toast("Enter height in cm (100–230)");
          break;
        }
        S.heights = S.heights.filter((x) => x.d !== dt);
        S.heights.push({ d: dt, cm: Math.round(cm * 10) / 10 });
        S.heights.sort((x, y) => (x.d < y.d ? -1 : 1));
        save();
        toast("Height saved");
        render(true);
        break;
      }
      case "hdel":
        S.heights = S.heights.filter((x) => x.d !== d.d);
        save();
        render(true);
        break;
      case "export":
        exportBackup();
        break;
      case "copy":
        copyBackup();
        break;
      case "import": {
        const v = $("#impTxt").value.trim();
        if (!v) {
          toast("Paste a backup first");
          break;
        }
        importText(v);
        break;
      }
      case "reset":
        if (
          confirm(
            "Erase ALL progress for " +
              P.name +
              " (both gear tracks) on this device? This cannot be undone.",
          )
        ) {
          ["advanced", "basic"].forEach((t) => lsDel(stateKey(P.name, t)));
          if (slugOf(P.name) === "haydyn") lsDel(LEGACY_KEY);
          S = defState();
          ui.focus = null;
          ui.day = null;
          showWelcome();
        }
        break;
    }
  });
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.act === "kg") {
      const sid = el.dataset.sid,
        o = el.dataset.o,
        k = +el.dataset.k,
        v = el.value.replace(",", ".").trim();
      S.kg[sid] = S.kg[sid] || {};
      const arr = (S.kg[sid][o] = S.kg[sid][o] || []);
      arr[k] = v;
      const def = defOf(sid),
        ex = def && def.ex.find((x) => String(x.o) === o),
        e1 = ex && effEx(sid, ex);
      if (e1 && v) S.lastKg[kgKey(e1)] = v; // per variant: a trap-bar load never prefills a suitcase deadlift (spec 13 §5.3)
      save();
    }
  });
  // Library search: update the results only, so the field keeps focus while typing (spec 08 §7.2).
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.id !== "libQ" || ui.view !== "library") return;
    libUi().q = el.value;
    const r = $("#libRes"),
      n = $("#libN");
    if (r) r.innerHTML = libResults();
    if (n) n.textContent = libCount();
  });
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.id === "welName" && ui.wel) {
      ui.wel.name = el.value;
      ui.wel.err = false;
      $("#welErr").textContent = "";
    }
  });
  document.addEventListener(
    "toggle",
    (e) => {
      const t = e.target;
      if (t && t.dataset && t.dataset.gk) {
        if (t.open) ui.open[t.dataset.gk] = 1;
        else delete ui.open[t.dataset.gk];
      }
    },
    true,
  );
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.id === "selPhase") {
      const w = $("#selWeek");
      const max = el.value === "Phase 1" ? 8 : 30;
      w.innerHTML = Array.from(
        { length: max },
        (_, i) => `<option value="${i + 1}">Week ${i + 1}</option>`,
      ).join("");
    } else if (el.id === "impFile" && el.files && el.files[0]) {
      const r = new FileReader();
      r.onload = () => importText(String(r.result));
      r.readAsText(el.files[0]);
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    if (T.end) tick();
    else drawTimer();
    syncWeek();
    const a = document.activeElement;
    if (!a || (a.tagName !== "INPUT" && a.tagName !== "TEXTAREA")) render(true);
  });

  /* ---------- init ---------- */
  syncWeek();
  if (S.started) render();
  else showWelcome();
  // Offline + install (spec 05 §8). Not on file:// or test pages. "App updated" once when a new version takes over.
  if ("serviceWorker" in navigator && location.protocol !== "file:" && !/[?&]test\b/.test(location.search)) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (had) toast("App updated");
    });
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }
  /* ---------- test hook (only with ?test in the URL) ---------- */
  if (/[?&]test\b/.test(location.search))
    window.__dunk = {
      ytSrc,
      WU,
      wuMins,
      warmList,
      kgFor,
      completeSet,
      stopTimer,
      plTimer: () => timerRun(),
      roadModel,
      liftLines,
      exType,
      todayLabel,
      historyOf,
      bestOf,
      stampMeta,
      backfillMeta,
      kgKey,
      bwDef,
      gearList,
      capGear,
      todayGroups,
      ribbonModel,
      curItems,
      today,
      addDays,
      bwKey,
      render,
      todayState,
      todayLine,
      dayStops,
      dayAt,
      stepDay,
      itemOf,
      startedToday,
      openDay,
      libGo,
      begin,
      programModel,
      nextItem,
      effEx,
      exInfo,
      guideOf,
      demoIds,
      libIndex,
      libSearch,
      libFilter,
      normalize,
      defState,
      LC_RANK,
      speedStage,
      stageCapOf,
      stageHold,
      answerClean,
      isGame,
      gameSet,
      allowance,
      idealOf,
      weekDensity,
      placeSessions,
      rollPlan,
      ceilOf,
      scaleSession,
      owedTest,
      carryTest,
      recordTest,
      jumpSummary,
      maxHold,
      bestTouch,
      recordTouch,
      runDef,
      afterSet,
      plAction,
      toggleGame,
      togglePractice,
      isPractice,
      stampRun,
      placeWeekP2,
      hardDays,
      restDayOf,
      isMaxWeek,
      monthlyDue,
      switchToSeason,
      seedSeason,
      withAlt,
      views: { workoutHTML, howSheet, plMoreSheet, recoverySheet, viewHome, viewPlan, viewSettings, viewProgram, viewPlayer, viewPlanWeek, gamesSheet, viewLibrary, viewLibEntry, libFilterSheet },
      ui,
      getState: () => S,
      setState: (o) => {
        S = normalize(o);
      },
    };
})();
