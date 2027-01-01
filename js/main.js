(() => {
const S = window.SITE, D = window.I18N;
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const phone = matchMedia("(max-width:700px)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("katery." + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("katery." + k, JSON.stringify(v)); } catch {} }
};
const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

/* ---------- languages: page English is read from the HTML ---------- */
const texts = $$("[data-i]"), arias = $$("[data-i-aria]"), alts = $$("[data-i-alt]");
texts.forEach(n => D.en[n.dataset.i] ??= n.textContent);
arias.forEach(n => D.en[n.dataset.iAria] ??= n.getAttribute("aria-label"));
alts.forEach(n => D.en[n.dataset.iAlt] ??= n.alt);
let lang = "en", T = D.en;
const onLang = [];
function setLang(l, user) {
  if (!D[l]) l = "en";
  lang = l; T = D[l];
  document.documentElement.lang = l; document.title = T.title;
  texts.forEach(n => n.textContent = T[n.dataset.i]);
  arias.forEach(n => n.setAttribute("aria-label", T[n.dataset.iAria]));
  alts.forEach(n => n.alt = T[n.dataset.iAlt]);
  $$("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l));
  onLang.forEach(f => f());
  if (user) store.set("lang", l);
}
$$("[data-lang]").forEach(b => b.onclick = () => setLang(b.dataset.lang, true));

/* ---------- menu and contact popover ---------- */
const menu = $(".menu"), nav = $("#nav"), contact = $(".contact"), pop = $("#pop"), pic = $(".menupic");
const navLinks = $$("li a", nav), small = matchMedia("(max-width:1240px)");
navLinks.forEach((a, i) => {
  a.parentElement.style.setProperty("--i", i);
  const on = () => $$("img", pic).forEach((m, k) => m.classList.toggle("on", k === i));
  a.addEventListener("pointerenter", on); a.addEventListener("focus", on);
});
function openMenu(o) {
  if (o && !pic.children.length) pic.append(...navLinks.map((a, i) => el("img", { src: `media/photos/${a.dataset.pic}.webp`, alt: "", className: i ? "" : "on" })));
  nav.classList.toggle("open", o); menu.setAttribute("aria-expanded", o);
  document.documentElement.style.overflow = o ? "hidden" : "";
  $("main").inert = $("footer").inert = o; if (o) openPop(false);
}
function openPop(o) { pop.hidden = !o; contact.setAttribute("aria-expanded", o); }
menu.onclick = () => openMenu(!nav.classList.contains("open"));
contact.onclick = () => { const o = pop.hidden; openMenu(false); openPop(o); };
nav.addEventListener("click", e => e.target.closest("a") && openMenu(false));
$(".brand").addEventListener("click", () => openMenu(false));
pop.addEventListener("click", e => e.target.closest("a") && openPop(false));
small.addEventListener("change", () => openMenu(false));
addEventListener("pointerdown", e => { if (!e.target.closest(".reachus")) openPop(false); });
addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (!pop.hidden) { openPop(false); contact.focus(); }
  if (nav.classList.contains("open")) { openMenu(false); menu.focus(); }
});
const wa = S.whatsapp.replace(/\D/g, "");
$$(".num").forEach(n => n.textContent = S.phone);
$$("a.tel").forEach(a => a.textContent = S.phone);
$$("a.call,a.tel").forEach(a => a.href = "tel:" + S.phone.replace(/[^\d+]/g, ""));
$$("a.wa").forEach(a => a.href = "https://wa.me/" + wa);

/* ---------- hero ---------- */
const hero = $(".hero"), vid = $("video", hero), pause = $(".pause");
let still = calm;
function motion() {
  pause.textContent = still ? T.play : T.pause; pause.setAttribute("aria-pressed", still);
  still ? vid.pause() : vid.play().catch(() => {});
}
if (!calm) vid.src = phone ? "media/hero-s.mp4" : "media/hero.mp4";
pause.onclick = () => { still = !still; motion(); };
new IntersectionObserver(([e]) => { if (!still) e.isIntersecting ? vid.play().catch(() => {}) : vid.pause(); }).observe(hero);
onLang.push(motion);

/* ---------- drone flight driven by scroll ---------- */
const fly = $(".fly"), cv = $("canvas", fly), cx = cv.getContext("2d"), plates = $(".cap"), spots = $(".spots");
const N = phone ? 37 : 48, dir = phone ? "m" : "d", frames = Array(N);
// label positions as a share of the last frame
const at = phone ? [[.32, .83], [.6, .41], [.72, .25], [.72, .7]] : [[.2, .28], [.615, .4], [.67, .25], [.665, .72]];
let step = -1, shown = -1;
const load = i => { if (frames[i]) return; const im = frames[i] = new Image(); im.onload = () => { im.ok = 1; shown = -1; draw(); }; im.src = `media/fly/${dir}/${String(i).padStart(2, "0")}.webp`; };
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect();
  if (calm) return load(N - 1);
  // coarse pass first so scrubbing works early, then fill the gaps
  for (const k of [8, 4, 2, 1]) for (let i = 0; i < N; i += k) load(i);
  load(N - 1);
}, { rootMargin: "120% 0px" }).observe(fly);
function size() {
  const r = Math.min(devicePixelRatio || 1, 2);
  cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r; shown = -1;
}
function prog(n) { const b = n.getBoundingClientRect(); return clamp(-b.top / Math.max(1, b.height - innerHeight)); }
function draw() {
  const p = calm ? 1 : prog(fly), want = Math.round(clamp(p / .86) * (N - 1));
  const s = p < .3 ? 0 : p < .72 ? 1 : 2;
  if (s !== step) {
    const first = step < 0; step = s; const h = $("h2", plates);
    h.textContent = T.f[s];
    if (!first && !calm) { plates.classList.add("swap"); void plates.offsetWidth; plates.classList.remove("swap"); }
  }
  spots.classList.toggle("on", p > .84);
  let i = want; for (let k = 0; k < N && !frames[i]?.ok; k++) i = clamp(want + (k % 2 ? 1 : -1) * (k + 1 >> 1), 0, N - 1);
  const im = frames[i]; if (!im?.ok || i === shown) return; shown = i;
  const k = Math.max(cv.width / im.width, cv.height / im.height), w = im.width * k, h = im.height * k;
  // keep the land (right of centre) in frame when the sides are cropped
  const ox = (cv.width - w) * (phone ? .86 : .62), oy = (cv.height - h) / 2;
  cx.drawImage(im, ox, oy, w, h);
  const r = cv.width / cv.clientWidth;
  const top = plates.offsetTop;
  $$("span", spots).forEach((n, j) => {
    const x = (ox + at[j][0] * w) / r, y = (oy + at[j][1] * h) / r, half = n.offsetWidth / 2 + 10, W = cv.clientWidth;
    n.style.left = x + "px"; n.style.top = y + "px"; n.style.setProperty("--dx", clamp(x, half, W - half) - x + "px");
    // drop labels that fall off screen or behind the sign
    n.hidden = x < 0 || x > W || y < 170 || y > top - 6;
  });
}
onLang.push(() => { spots.replaceChildren(...T.spots.map(t => el("span", { textContent: t }))); step = shown = -1; draw(); });

/* ---------- dialog for photos and film ---------- */
const box = $(".box"), slot = $("div", box), capt = $("p", box);
function show(node, text) { slot.replaceChildren(node); capt.textContent = text; box.showModal(); }
$(".line", box).onclick = () => box.close();
box.onclick = e => e.target === box && box.close();
box.addEventListener("close", () => slot.replaceChildren());
$(".filmbtn").onclick = () => show(el("video", { src: "media/flight.mp4", controls: true, autoplay: !calm, muted: true, playsInline: true }), T.film);

/* ---------- photographs ---------- */
{
  const reel = $(".reel"), ul = $("ul", reel);
  const order = ["04", "17", "11", "06", "16", "14", "05", "07", "01", "12", "18"], tall = new Set(["17", "16", "05", "07", "01", "18"]);
  for (const id of order) {
    const t = tall.has(id), im = el("img", { src: `media/photos/${id}.webp`, loading: "lazy", width: t ? 1050 : 1400, height: t ? 1400 : 1050 });
    const b = el("button", { type: "button" }, im), li = el("li", {}, b, el("p"));
    b.onclick = () => show(el("img", { src: im.src, alt: T.cap[id] }), T.cap[id]);
    li.dataset.id = id; ul.append(li);
  }
  onLang.push(() => $$("li", ul).forEach(li => { const t = T.cap[li.dataset.id]; $("p", li).textContent = t; $("img", li).alt = t; $("button", li).setAttribute("aria-label", `${T.open}: ${t}`); }));
  const go = d => reel.scrollBy({ left: d * reel.clientWidth * .7, behavior: calm ? "auto" : "smooth" });
  $(".prev").onclick = () => go(-1); $(".next").onclick = () => go(1);
  reel.onkeydown = e => { if (e.target === reel && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); go(e.key === "ArrowLeft" ? -1 : 1); } };
}

/* ---------- price: pick squares ---------- */
{
  const f = $(".cells"), big = $(".big"), det = $(".det"), nf = n => Math.round(n).toLocaleString("en-IN");
  let c = S.cents;
  for (let i = 0; i < S.cents; i++) f.append(el("i"));
  const cells = [...f.children];
  const paint = () => {
    const l = c * S.lakhPerCent, cr = l >= 100;
    big.textContent = `₹${cr ? +(l / 100).toFixed(2) : +l.toFixed(1)} ${cr ? T.crore : T.lakh}`;
    det.textContent = fill(c === 1 ? T.det1 : T.det, { c, s: nf(c * 435.6) });
    f.setAttribute("aria-valuenow", c); f.setAttribute("aria-valuetext", `${det.textContent}, ${big.textContent}`);
    cells.forEach((x, i) => x.classList.toggle("on", i < c));
  };
  const set = n => { c = clamp(n, 1, S.cents); paint(); };
  const at = e => cells.indexOf(document.elementFromPoint(e.clientX, e.clientY));
  const hover = k => cells.forEach((x, i) => x.classList.toggle("hov", i <= k));
  f.addEventListener("click", e => { const i = at(e); if (i >= 0) set(i + 1); });
  f.addEventListener("pointermove", e => { const i = at(e); if (i < 0) return; if (e.buttons) set(i + 1); else if (e.pointerType === "mouse") hover(i); });
  f.addEventListener("pointerleave", () => hover(-1));
  f.addEventListener("keydown", e => {
    const row = getComputedStyle(f).gridTemplateColumns.split(" ").length;
    const n = { ArrowRight: c + 1, ArrowLeft: c - 1, ArrowDown: c + row, ArrowUp: c - row, Home: 1, End: S.cents }[e.key];
    if (n !== undefined) { e.preventDefault(); set(n); }
  });
  $(".all").onclick = () => set(S.cents);
  onLang.push(paint);
}

/* ---------- checks ---------- */
{
  const ul = $(".ticks"), count = $(".count"), bar = $(".meter i"), on = new Set(store.get("ticks", []));
  D.en.ticks.forEach((_, i) => {
    const inp = el("input", { type: "checkbox", id: "tick" + i, checked: on.has(i) });
    inp.onchange = () => { inp.checked ? on.add(i) : on.delete(i); store.set("ticks", [...on]); paint(); };
    ul.append(el("li", {}, el("label", { htmlFor: "tick" + i }, inp, el("span", {}, el("b"), el("span")))));
  });
  const paint = () => {
    $$("li", ul).forEach((li, i) => { $("b", li).textContent = T.ticks[i][0]; $("span span", li).textContent = T.ticks[i][1]; });
    const t = T.ticks.length; count.textContent = fill(T.count, { n: on.size, t }); bar.style.width = on.size / t * 100 + "%";
  };
  onLang.push(paint);
}

/* ---------- visit request, written as they choose ---------- */
{
  const f = $("form"), nm = $("#nm"), err = $("#nmerr"), sent = $(".sent"), pre = $(".preview");
  const picked = n => $(`[name=${n}]:checked`, f);

  // Calendar. "Now" is taken in India, and every date is handled as a UTC day so no time zone can shift it.
  const box = $("#picker"), days = $(".days"), slots = $(".slots"), derr = $("#derr"), DAY = 864e5;
  const now = new Date(Date.now() + 198e5), today = Math.floor(now / DAY) * DAY, HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
  const last = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 7, 0);
  const first = HOURS.at(-1) > now.getUTCHours() ? today : today + DAY;
  let day = null, hour = null, focus = first, shownMonth = new Date(first);
  const fmt = (t, o) => new Intl.DateTimeFormat({ en: "en-GB", hi: "hi-IN", ta: "ta-IN" }[lang] + "-u-nu-latn", { timeZone: "UTC", ...o }).format(t);
  const long = t => fmt(t, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const clock = h => `${h % 12 || 12}:00 ${h < 12 ? "am" : "pm"}`;
  // In a Hindi or Tamil sentence the part of the day comes first, without am or pm
  const spoken = h => {
    const part = { hi: ["सुबह", "दोपहर", "शाम"], ta: ["காலை", "மதியம்", "மாலை"] }[lang];
    return part ? `${part[h < 12 ? 0 : h < 16 ? 1 : 2]} ${h % 12 || 12}:00` : clock(h);
  };
  const monthOf = t => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1); };
  function calendar(move) {
    const m = monthOf(shownMonth), d = new Date(m), end = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0);
    $("#mon").textContent = fmt(m, { month: "long", year: "numeric" });
    $(".pm").disabled = m <= monthOf(first); $(".nm").disabled = end >= last;
    $(".week").replaceChildren(...Array.from({ length: 7 }, (_, i) => el("span", { textContent: fmt(Date.UTC(2023, 0, 1 + i), { weekday: lang === "en" ? "short" : "narrow" }) })));
    if (focus < m || focus > end) focus = Math.max(m, first);
    const list = [];
    for (let t = m; t <= end; t += DAY) {
      const b = el("button", { type: "button", textContent: new Date(t).getUTCDate(), disabled: t < first || t > last, tabIndex: t === focus ? 0 : -1 });
      b.dataset.t = t; b.setAttribute("aria-label", long(t)); b.setAttribute("aria-pressed", t === day);
      if (t === today) b.setAttribute("aria-current", "date");
      list.push(b);
    }
    list[0].style.gridColumnStart = d.getUTCDay() + 1;
    days.replaceChildren(...list);
    if (move) $("[tabindex='0']", days).focus();
    slots.replaceChildren(...HOURS.map(h => {
      const off = day === today && h <= now.getUTCHours(), b = el("button", { type: "button", textContent: clock(h), disabled: off });
      if (off && hour === h) hour = null;
      b.setAttribute("aria-pressed", h === hour); b.dataset.h = h; return b;
    }));
  }
  days.onclick = e => { const b = e.target.closest("button"); if (!b) return; focus = +b.dataset.t; day = day === focus ? null : focus; derr.textContent = ""; calendar(true); paint(); };
  slots.onclick = e => { const b = e.target.closest("button"); if (!b) return; const h = +b.dataset.h; hour = hour === h ? null : h; calendar(); $(`[data-h="${h}"]`, slots).focus(); paint(); };
  days.onkeydown = e => {
    const n = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (!n) return;
    e.preventDefault(); focus = clamp(focus + n * DAY, first, last); shownMonth = new Date(focus); calendar(true);
  };
  const turn = (n, b) => { shownMonth = new Date(Date.UTC(shownMonth.getUTCFullYear(), shownMonth.getUTCMonth() + n, 1)); calendar(); if (b.disabled) $(n < 0 ? ".nm" : ".pm").focus(); };
  $(".pm").onclick = e => turn(-1, e.currentTarget); $(".nm").onclick = e => turn(1, e.currentTarget);
  const onDate = () => picked("when").value === "0";
  const timing = () => {
    const k = +picked("when").value, d = day === null ? "______" : long(day);
    return !k && hour !== null ? fill(T.whent, { d, h: spoken(hour) }) : fill(T.when[k], { d });
  };

  const write = () => [
    fill(T.msg, { n: nm.value.trim() || "______" }), timing(), T.uses[+picked("use").value], $("#msg").value.trim()
  ].filter(Boolean).join("\n");
  const paint = () => { box.hidden = !onDate(); pre.textContent = write(); };
  f.addEventListener("input", () => { paint(); sent.textContent = ""; if (nm.value.trim()) { err.textContent = ""; nm.removeAttribute("aria-invalid"); } });
  onLang.push(() => { $("[type=submit]", f).textContent = T.send; sent.textContent = ""; if (err.textContent) err.textContent = T.nameerr; if (derr.textContent) derr.textContent = T.daterr; calendar(); paint(); });
  f.onsubmit = e => {
    e.preventDefault();
    if (!nm.value.trim()) { err.textContent = T.nameerr; nm.setAttribute("aria-invalid", true); return nm.focus(); }
    if (onDate() && day === null) { derr.textContent = T.daterr; return $("[tabindex='0']", days).focus(); }
    const href = `https://wa.me/${wa}?text=${encodeURIComponent(write())}`;
    sent.replaceChildren(T.sentwa + " ", el("a", { href, target: "_blank", rel: "noopener", textContent: T.walink }));
    window.open(href, "_blank", "noopener");
  };
}
$$(".map").forEach(a => a.href = S.mapUrl);

/* ---------- statement: words come into focus as you read ---------- */
const say = $(".say p"); let words = [];
onLang.push(() => {
  if (calm) return;
  words = T.say.split(" ").map(w => el("span", { textContent: w }));
  say.replaceChildren(...words.flatMap((w, i) => i ? [" ", w] : [w]));
});

/* ---------- one scroll loop ---------- */
const mist = $(".mist"), climb = $(".climb"), secs = $$("main section[id]"), links = navLinks;
let tick = false;
function frame() {
  tick = false; draw();
  const H = innerHeight;
  if (!calm) {
    hero.style.setProperty("--s", clamp(scrollY / H));
    const a = say.getBoundingClientRect(), p = clamp((H * .88 - a.top) / (a.height + H * .38));
    words.forEach((w, i) => w.style.setProperty("--o", .3 + .7 * clamp(p * (words.length + 6) - i, 0, 6) / 6));
    mist.style.setProperty("--m", clamp(prog(mist) * 2.2).toFixed(3));
    const b = climb.getBoundingClientRect(); climb.style.setProperty("--p", clamp((H * .9 - b.top) / (H * .45)).toFixed(3));
  }
  const cur = secs.filter(s => s.getBoundingClientRect().top < H * .4).pop();
  links.forEach(a => a.hash === "#" + cur?.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
}
const ask = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
addEventListener("scroll", ask, { passive: true }); addEventListener("resize", () => { size(); ask(); });

const q = new URLSearchParams(location.search).get("lang");
size(); setLang(q || store.get("lang", "en")); frame();
})();
