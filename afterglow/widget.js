// Afterglow, white edition: the month as a fading pastel sunset, printed in round dots on white paper.
const C = { bg: "#F7F7F5", off: "#E6E6E2", ink: "#252627", sub: "#858585", skyTop: "#8EB4D0", skyMid: "#ACD2D4", hor: "#FFD59A", cloud: "#A49FBA", under: "#F6A494", sun0: "#FFE49B", sun1: "#FFAB74", sea: "#91B6C9", glint: "#FFBA91", peach: "#FF966F", past: "#343536" };
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"], WEEK = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
// ---- dates (from parts.js) ----
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (ms, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(ms))) p[type] = +value; return dayAt(p.year, p.month, p.day); };
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
// ---- 5 x 7 dot font (from start.js) ----
const F57 = "0000000ehjlphe4c4444eeh1248vv2421he26aiv22vgu11he68guhhev124888ehhehheehhf12cehhvhhhuhhuhhuehgggheuhhhhhuvgguggvvggugggehgnhhfhhhvhhhe44444e72222ichikokihggggggvhrllhhhhpljhhhehhhhheuhhugggehhhliduhhukihfgge11uv444444hhhhhhehhhhha4hhhllrhhha4ahhhha4444v1248gv0440440000v000op248j300000cc01248g0", K57 = " 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:-%./";
const matrix = (text, { on = 1, off = 0, columns = 0 } = {}) => { const cs = (String(text) || " ").toUpperCase().split("").map(c => Math.max(0, K57.indexOf(c)) * 7), own = Math.max(0, cs.length * 6 - 1), cols = Math.max(columns, own), l = Math.floor((cols - own) / 2), data = [];
  for (let r = 0; r < 7; r++) for (let i = 0; i < cols; i++) { const j = i - l, c = cs[Math.floor(j / 6)]; data.push(j >= 0 && j < own && j % 6 < 5 && parseInt(F57[c + r], 32) >> (4 - j % 6) & 1 ? on : off); }
  return { data, columns: cols }; };
// ---- color and chance ----
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const x = hx(a), y = hx(b), q = Math.max(0, Math.min(1, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * q).toString(16).padStart(2, "0")).join(""); };
const BG = hx(C.bg), OFF = 0;   // an unlit dot: 0 takes the Dots' `empty`, the ink at 8% (#25262714, on the paper #E6E6E2)
// Dark mode twin: deep paper, light ink. Light mode stays exactly as specified.
const P = (light, dark) => ({ light, dark }), PAPER = P(C.bg, "#1C1D1F"), INK = P(C.ink, "#ECECE8"), SUB = P(C.sub, "#9A9A98"), EMPTY = P("#25262714", "#ECECE81A");
const pre = c => "#" + hx(c).map((v, i) => Math.max(0, Math.min(255, Math.round((v - 0.102 * BG[i]) / 0.898))).toString(16).padStart(2, "0")).join("") + "E5";   // the color c as it lies on the paper, written with 90% strength so that a tinted Home Screen keeps strengths, not colors
const h2 = (x, y, s) => { let h = (Math.imul(x + 7, 374761393) + Math.imul(y + 13, 668265263) + Math.imul(s + 5, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };   // same chance for the same dot and seed
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y, o = 0) => (BAY[((y + o) & 3) * 4 + ((x + 2 * o) & 3)] + 0.5) / 16;   // ordered dither

// The sunset: W x H dots. Day n of dim lowers the sun and moves the palette from blue/mint to peach to lavender. Seeded by the date.
const scene = (W, H, n, dim, seed) => {
  const t = (n - 1) / (dim - 1), S = seed % 997, R = (x, y, k) => h2(x, y, S * 31 + k);
  const hz = Math.round(H * 0.6), sh = H - hz, r = Math.min(H * 0.17, W * 0.11), cx = W / 2, sc = W / 36, tall = H < 16 ? 2 : H > 24 ? 4 : 3;
  const y0 = Math.max(r + 2, H * 0.2), cy = Math.round(y0 + (hz + r * 0.5 - y0) * Math.pow(t, 1.1)), vis = 1 - 0.8 * Math.pow(t, 1.5);
  const top = mix(C.skyTop, C.cloud, t * 0.5), mid = mix(C.skyMid, C.cloud, t * 0.35), hor = mix(C.hor, C.under, t * 0.65), sea = mix(C.sea, C.cloud, t * 0.35);
  const cl = new Map(), nc = Math.max(3, Math.round(W / 9)) + Math.round(t * 2);   // clouds: 1 body, 2 pink underside, 3 body that catches some pink
  for (let k = 0; k < nc; k++) { const len = Math.max(6, Math.round(W * (0.17 + 0.23 * R(k, 1, 11)))), x0 = Math.round(R(k, 2, 12) * (W - len * 0.5) - len * 0.25), y1 = Math.round(hz * (0.4 + 0.34 * R(k, 3, 13)));
    for (let i = 0; i < len; i++) { const th = Math.round(Math.sin(Math.PI * (i + 0.5) / len) * (0.7 + tall * R(k, (i >> 1) + 20, 14)));
      for (let c = 0; c < Math.min(tall, th); c++) { const x = x0 + i, y = y1 - c; if (x >= 0 && x < W && y > 0 && y < hz - 1 && R(x, y, 15) > 0.05) cl.set(y * W + x, Math.max(cl.get(y * W + x) || 0, c === 0 ? 2 : c === 1 && R(x, y, 16) < 0.4 ? 3 : 1)); } } }
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = x + 0.5, py = y + 0.5, d = Math.hypot(px - cx, py - cy), a = R(x, y, 1), e = (R(x, y, 3) - 0.5) * 0.3;
    let c = OFF;
    if (y < hz) {
      const u = py / hz + (bay(x, y) - 0.5) * 0.07, sky = u < 0.5 ? mix(top, mid, u / 0.5) : mix(mid, hor, Math.pow((u - 0.5) / 0.5, 1.3)), k = cl.get(y * W + x);
      if (d <= r) c = pre(mix(C.sun0, C.sun1, Math.pow(d / r, 1.8)));
      else if (d <= r + 1) c = OFF;   // a clear ring keeps the sun round
      else if (k === 2) c = pre(C.under);
      else if (k === 3) c = pre(mix(C.cloud, C.under, 0.55));
      else if (k === 1) c = pre(mix(C.cloud, sky, 0.15));
      else c = pre(sky);
    } else {   // the sea: calm blue with glints right under the sun, short, uneven and wider the lower they are
      const j = y - hz, gx = Math.abs(px - cx) / (sc * (3.4 + j * 1.3)), w = Math.exp(-gx * gx), o = (j * 5) % 3, cell = Math.floor((x + o) / 3), pos = (x + o) % 3, q = R(cell, y, 5), s = R(cell, y, 6), len = 1 + Math.floor(R(cell, y, 7) * 3);
      if (pos < len && q < 0.95 * w * (0.35 + 0.65 * Math.exp(-j / (sh * 0.55))) * vis) c = pre(s < 0.7 ? C.glint : mix(C.glint, C.sun0, 0.6));
      else if (bay(x, y, 3) + e < 0.05 + 0.14 * (j / sh)) c = OFF;
      else c = pre(mix(sea, C.hor, 0.12 * (1 - j / sh)));
    }
    out.push(c);
  }
  return out;
};

const info = ctx => { const day = dayOf(ctx.now, ctx.timeZone), p = partsOf(day), dim = daysInMonth(p.year, p.month), checks = ctx.state.checks || {};
  return { day, dim, n: p.n, left: dim - p.n, pct: Math.round(p.n / dim * 100), mon: MON[p.month - 1], wd: WEEK[p.weekday], checks, done: !!checks[day], seed: p.year * 10000 + p.month * 100 + p.n }; };
const lab = s => Text(s, { font: 13, design: "monospaced", color: SUB, lineLimit: 1 });
const top = s => Text(s, { font: 13, design: "monospaced", weight: "bold", color: INK, lineLimit: 1 });   // the date label: heavier than the rest, so it still leads on a tinted Home Screen
const dots = (m, pitch, o = {}) => Dots({ data: m.data, columns: m.columns, gap: 0.2, shape: "circle", color: INK, empty: EMPTY, width: m.columns * pitch, height: m.data.length / m.columns * pitch, ...o });   // a number is the strength of the ink, 0 an unlit dot
const num = (s, pitch, label) => dots(matrix(s, { on: 1, off: OFF }), pitch, { label, accentable: true });
const sceneDots = (W, H, w, I) => dots({ data: scene(W, H, I.n, I.dim, I.seed), columns: W }, w / W, { label: "Sunset, day " + I.n + " of " + I.dim });
const month = (w, I) => dots({ data: Array.from({ length: I.dim }, (_, i) => { const d = i + 1; return d < I.n ? (I.checks[I.day - I.n + d] ? 0.95 : 0.57) : d === I.n ? pre(C.peach) : 0.1; }), columns: I.dim }, w / I.dim, { today: I.n - 1, label: "Day " + I.n + " of " + I.dim });
const DISC = ["..XXX..", ".XXXXX.", "XXXXXXX", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX.."], RING = ["..XXX..", ".X...X.", "X.....X", "X.....X", "X.....X", ".X...X.", "..XXX.."], TICK = ["3,1", "4,2", "3,3", "2,4", "1,5"];
const check = on => Button({ action: "toggle", style: "plain" }, ZStack({ width: 32, height: 32 }, Dots({ columns: 7, gap: 0.2, shape: "circle", color: INK, empty: EMPTY, width: 28, height: 28, label: on ? "Checked today" : "Check today",
  data: DISC.flatMap((row, r) => [...row].map((ch, c) => ch === "." || (on && TICK.includes(r + "," + c)) ? null : on || RING[r][c] === "X" ? 1 : OFF)) })));
const ROOT = { containerBackground: { linear: [PAPER, PAPER] }, tint: C.peach, color: INK, padding: 4, maxWidth: "infinity", maxHeight: "infinity", align: "leading" };
const head = (I, dp, label) => HStack({ align: "top" }, VStack({ align: "leading", spacing: 4 }, top(I.mon + " · " + I.wd), num(String(I.n), dp, "Day " + I.n)), Spacer(), VStack({ align: "trailing", spacing: 4 }, lab(label), num(String(I.left), dp, I.left + " days left")));

widget = {
  layout: 2,
  initialState: { checks: {} }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    toggle(ctx) { const d = dayOf(ctx.now, ctx.timeZone), c = { ...(ctx.state.checks || {}) }; if (c[d]) delete c[d]; else c[d] = 1;
      ctx.state.checks = Object.fromEntries(Object.keys(c).map(Number).sort((a, b) => b - a).slice(0, 400).map(k => [k, 1])); },
  },
  render(ctx) {
    const f = ctx.family, I = info(ctx), w = ctx.width - 40, room = ctx.height - 44;   // room: what is left of the height inside the margins, with 4 to spare
    const rows = (avail, pitch, cap) => Math.max(8, Math.min(cap, Math.floor(avail / pitch)));   // as many dot rows as fit
    if (f === "small") return VStack({ ...ROOT, spacing: 2 }, HStack({ height: 32, align: "center" }, top(I.mon + " · " + I.wd), Spacer(), check(I.done)),
      sceneDots(28, 13, w, I), num(String(I.n), 4, "Day " + I.n));
    if (f === "medium") { const lw = Math.round(w * 0.325), sw = w - lw - 6, W = Math.round(sw / 5.5), H = rows(room - 5 - w / I.dim, sw / W, 18);
      return VStack({ ...ROOT, spacing: 5 }, HStack({ align: "top", spacing: 6 },
        VStack({ align: "leading", spacing: 4, width: lw }, HStack({ height: 32, align: "center" }, top(I.mon + "·" + I.wd), Spacer(), check(I.done)),
          num(String(I.n), 5.5, "Day " + I.n), HStack({ spacing: 5, align: "center" }, num(String(I.left), 3.2, I.left + " days left"), lab("LEFT"))),
        sceneDots(W, H, sw, I)), month(w, I)); }
    if (f === "extraWide") { const cw = (w - 32) / 2;
      return HStack({ ...ROOT, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, head(I, 8, "DAYS LEFT"), Spacer(),
        VStack({ align: "leading", spacing: 4 }, lab("MONTH"), num(I.pct + "%", 8, I.pct + " percent of the month")), Spacer(), month(cw, I), Spacer(), HStack({ align: "center" }, Spacer(), check(I.done))),
        sceneDots(44, rows(room, cw / 44, 45), cw, I)); }
    const big = f === "extraLarge", W = big ? 44 : 63, gap = big ? 24 : 16, dp = big ? 8 : 7, fixed = 20 + 7 * dp + w / I.dim + (big ? 35 : 32) + 3 * gap;
    return VStack({ ...ROOT, spacing: gap }, head(I, dp, "DAYS LEFT"), sceneDots(W, rows(room - fixed, w / W, Math.floor(2000 / W)), w, I), month(w, I),
      HStack({ align: "center" }, num(I.pct + "%", big ? 5 : 3.5, I.pct + " percent of the month"), Spacer(), check(I.done)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const I = info(ctx); return Gauge({ value: I.n, min: 0, max: I.dim, valueLabel: String(I.left), label: "Left", style: "circularCapacity" }); },
    rectangular: ctx => { const I = info(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Afterglow", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(I.mon + " " + I.n + " · " + I.left + " left", { font: 15, lineLimit: 1 }), Progress({ value: I.n, total: I.dim })); },
    inline: ctx => { const I = info(ctx); return Text(I.left + (I.left === 1 ? " day" : " days") + " left in " + I.mon[0] + I.mon.slice(1).toLowerCase(), { lineLimit: 1 }); },
  },
  control: ctx => ({ title: "Check today", value: info(ctx).done ? "Checked" : "Not checked", icon: "check", action: "toggle" }),
};
