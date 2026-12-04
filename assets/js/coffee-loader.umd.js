(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.LithaCoffeeLoader = factory();
})(typeof self !== "undefined" ? self : this, function () {
"use strict";
/*!
 * litha-coffee-loader — indicateur de chargement « machine à café » (fenêtre modale).
 * JavaScript pur, sans dépendance, indépendant de tout framework. Licence MIT.
 */

const DRINKS = {
  espresso:   { liquid: "#4a2511", foam: "#c68b59", cup: 56, fill: 0.82, foamH: 4 },
  long:       { liquid: "#6f3b1e", foam: "#d9a066", cup: 72, fill: 0.88, foamH: 5 },
  cappuccino: { liquid: "#8a5230", foam: "#fff1dc", cup: 72, fill: 0.88, foamH: 14 }
};

const I18N = {
  fr: {
    loading: "Chargement en cours",
    ready: "Votre café est prêt !",
    enjoy: "Déguster ☕",
    close: "Fermer",
    percent: (p) => p + " %",
    drinks: { espresso: "Espresso", long: "Café long", cappuccino: "Cappuccino" },
    messages: [
      "Mouture des grains…",
      "Préchauffage de la machine…",
      "Extraction en cours…",
      "Le café met du temps à être bon, comme les bons sites.",
      "Presque prêt, ne touchez pas à la tasse !"
    ]
  },
  en: {
    loading: "Loading",
    ready: "Your coffee is ready!",
    enjoy: "Enjoy ☕",
    close: "Close",
    percent: (p) => p + "%",
    drinks: { espresso: "Espresso", long: "Long coffee", cappuccino: "Cappuccino" },
    messages: [
      "Grinding the beans…",
      "Warming up the machine…",
      "Extracting…",
      "Good coffee takes time, just like good websites.",
      "Almost ready, hands off the cup!"
    ]
  }
};

const DEFAULTS = {
  drink: "espresso",       // "espresso" | "long" | "cappuccino"
  locale: "auto",          // "auto" | "fr" | "en" | toute clé de `texts`
  texts: null,             // { loading, ready, enjoy, close, messages: [] } : surcharge des textes
  message: null,           // message fixe (désactive la rotation)
  messages: null,          // liste de messages qui défilent
  messageInterval: 2600,   // ms entre deux messages
  colors: {},              // backdrop, card, text, muted, machine, machineDark, cup, liquid, foam, accent, bean
  steam: true,             // vapeur quand le café est prêt
  beans: true,             // grains de café qui tombent pendant le chargement
  sound: false,            // petit carillon à la fin (désactivé par défaut)
  dismissible: false,      // bouton Fermer + touche Échap + clic sur le fond
  autoHide: true,          // ferme la fenêtre toute seule quand le café est prêt
  readyDelay: 1600,        // ms d'affichage de « prêt » avant fermeture auto
  container: null,         // élément parent (sinon document.body, plein écran)
  onStart: null, onProgress: null, onComplete: null, onStop: null
};

const CSS = `
:host{position:fixed;inset:0;z-index:var(--lcl-z,2147483000);display:block;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
:host([data-contained]){position:absolute}
*{box-sizing:border-box}
[hidden]{display:none!important}
.backdrop{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:1rem;background:var(--lcl-backdrop);opacity:0;transition:opacity .28s ease}
.backdrop.is-open{opacity:1}
.dialog{position:relative;width:min(340px,100%);padding:1.5rem 1.25rem 1.25rem;border-radius:18px;background:var(--lcl-card);color:var(--lcl-text);text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.45);transform:translateY(8px) scale(.98);transition:transform .28s ease}
.is-open .dialog{transform:none}
.dialog:focus{outline:none}
button:focus-visible{outline:3px solid var(--lcl-focus,#facc15);outline-offset:2px}
.close{position:absolute;top:.5rem;right:.5rem;width:2.2rem;height:2.2rem;border:0;border-radius:50%;background:transparent;color:inherit;font-size:1.4rem;line-height:1;cursor:pointer}
.machine{position:relative;width:130px;height:170px;margin:0 auto 1rem}
.top{position:absolute;inset:0 0 auto 0;height:54px;background:var(--lcl-machine);border-radius:14px 14px 4px 4px}
.top::before{content:"";position:absolute;left:14px;top:14px;width:18px;height:18px;border-radius:50%;background:#fff7ed;box-shadow:26px 0 0 #fdba74}
.spout{position:absolute;left:50%;top:50px;width:16px;height:12px;margin-left:-8px;background:var(--lcl-machine-dark);border-radius:0 0 6px 6px}
.stream{position:absolute;left:50%;top:62px;width:4px;height:calc(96px - var(--cup-h));margin-left:-2px;background:var(--lcl-liquid);transform-origin:top;animation:pour .9s ease-in-out infinite}
.base{position:absolute;left:-8px;right:-8px;bottom:0;height:12px;background:var(--lcl-machine-dark);border-radius:6px}
.cup{position:absolute;left:50%;bottom:12px;width:68px;height:var(--cup-h);margin-left:-34px;border:4px solid var(--lcl-cup);border-radius:0 0 18px 18px}
.cup::after{content:"";position:absolute;right:-20px;top:8px;width:14px;height:22px;border:4px solid var(--lcl-cup);border-left:0;border-radius:0 10px 10px 0}
.liquid{position:absolute;left:0;right:0;bottom:0;height:calc(var(--p,0) * var(--max) * 100%);background:var(--lcl-liquid);border-radius:0 0 14px 14px;overflow:hidden;transition:height .4s ease}
.liquid::before{content:"";position:absolute;top:0;left:0;right:0;height:var(--foam-h);background:var(--lcl-foam)}
.indet .liquid{animation:fillLoop 2.6s ease-in-out infinite alternate}
.done .stream{opacity:0;animation:none}
.steam{position:absolute;left:50%;bottom:calc(12px + var(--cup-h) + 4px);width:40px;height:30px;margin-left:-24px}
.steam i{position:absolute;bottom:0;width:6px;height:22px;border-radius:6px;background:rgba(255,255,255,.65);opacity:0}
.steam i:nth-child(1){left:4px}.steam i:nth-child(2){left:17px}.steam i:nth-child(3){left:30px}
.done .steam i{animation:rise 1.8s ease-out infinite}
.done .steam i:nth-child(2){animation-delay:.4s}.done .steam i:nth-child(3){animation-delay:.9s}
.beans{position:absolute;left:0;right:0;top:-16px;height:20px}
.beans i{position:absolute;top:0;width:10px;height:6px;border-radius:50%;background:var(--lcl-bean);opacity:0;animation:drop 1.6s linear infinite}
.beans i:nth-child(1){left:36px}.beans i:nth-child(2){left:62px;animation-delay:.5s}.beans i:nth-child(3){left:88px;animation-delay:1s}
.done .beans{display:none}
.title{margin:0 0 .25rem;font-size:1.15rem}
.msg{margin:0 0 1rem;min-height:2.8em;color:var(--lcl-muted)}
.bar{height:10px;border-radius:999px;overflow:hidden;background:rgba(255,247,237,.22);background:color-mix(in srgb,var(--lcl-text) 22%,transparent)}
.bar-fill{height:100%;width:0;border-radius:inherit;background:var(--lcl-accent);transition:width .3s ease}
.indet .bar-fill{width:40%;animation:slide 1.4s ease-in-out infinite}
.pct{margin-top:.4rem;min-height:1.3em;font-size:.85rem;font-weight:700}
.enjoy{margin-top:.9rem;padding:.6rem 1.3rem;border:0;border-radius:10px;background:var(--lcl-accent);color:#2d1b12;font:inherit;font-weight:700;cursor:pointer}
@keyframes pour{0%,100%{transform:scaleY(.2);opacity:.6}50%{transform:scaleY(1);opacity:1}}
@keyframes fillLoop{from{height:8%}to{height:calc(var(--max) * 100%)}}
@keyframes slide{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
@keyframes rise{0%{transform:translateY(6px) scaleY(.6);opacity:0}30%{opacity:.7}100%{transform:translateY(-18px) scaleY(1.1);opacity:0}}
@keyframes drop{0%{transform:translateY(-4px);opacity:0}20%{opacity:1}100%{transform:translateY(30px);opacity:0}}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation:none!important;transition:none!important}
  .stream{opacity:1}
  .indet .liquid{height:calc(var(--max) * 50%)}
  .indet .bar-fill{width:100%;opacity:.5}
  .steam,.beans{display:none}
  .dialog{transform:none}
}`;

const TEMPLATE = `
<div class="backdrop">
  <div class="dialog" role="dialog" aria-modal="true" aria-describedby="msg" tabindex="-1">
    <button type="button" class="close" hidden>×</button>
    <div class="machine" aria-hidden="true">
      <div class="top"></div><div class="spout"></div><div class="stream"></div>
      <div class="cup"><div class="liquid"></div></div>
      <div class="base"></div>
      <div class="steam"><i></i><i></i><i></i></div>
      <div class="beans"><i></i><i></i><i></i></div>
    </div>
    <h2 class="title"></h2>
    <p class="msg" id="msg" role="status" aria-live="polite"></p>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><div class="bar-fill"></div></div>
    <div class="pct" aria-hidden="true"></div>
    <button type="button" class="enjoy" hidden></button>
  </div>
</div>`;

const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const reducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

class CoffeeLoader {
  constructor(options = {}) {
    this.options = { ...DEFAULTS, ...options, colors: { ...(options.colors || {}) } };
    this.state = "idle"; // idle | loading | done | closing
    this.progress = null; // null = durée indéterminée, sinon 0..100
    this._timers = {};
  }

  /** true tant que la fenêtre est affichée. */
  get isVisible() { return this.state === "loading" || this.state === "done"; }

  /** Change des options (même pendant l'affichage). `colors` est fusionné. */
  update(options = {}) {
    const { colors, ...rest } = options;
    Object.assign(this.options, rest);
    if (colors) this.options.colors = { ...this.options.colors, ...colors };
    if (this._host) { this._render(); if (this.state === "loading") this._cycle(); }
    return this;
  }

  setDrink(name) {
    if (!DRINKS[name]) throw new Error("Boisson inconnue : " + name + " (" + Object.keys(DRINKS).join(", ") + ")");
    return this.update({ drink: name });
  }

  /** Message fixe ; `null` relance la rotation des messages. */
  setMessage(text) { return this.update({ message: text }); }

  /** Affiche la fenêtre, en durée indéterminée tant que setProgress n'est pas appelé. */
  start(options) {
    if (options) this.update(options);
    if (this.state === "closing") this._unmount();
    const fresh = this.state === "idle";
    if (fresh) this._mount();
    clearTimeout(this._timers.hide);
    this.state = "loading";
    this.progress = null;
    this._render();
    this._cycle();
    if (fresh && this.options.onStart) this.options.onStart();
    return this;
  }

  /** Progression réelle de 0 à 100 (ignorée si la fenêtre n'est pas affichée). À 100, le café est prêt. */
  setProgress(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || this.state !== "loading") return this;
    this.progress = clamp(n, 0, 100);
    this._paint();
    if (this.options.onProgress) this.options.onProgress(this.progress);
    if (this.progress >= 100) this._complete();
    return this;
  }

  /** Raccourci : le chargement est terminé, le café est prêt. */
  complete() { return this.state === "loading" ? this.setProgress(100) : this; }

  /** Ferme la fenêtre (avec fondu, sauf si { immediate: true } ou animations réduites). */
  stop({ immediate = false } = {}) {
    if (this.state !== "loading" && this.state !== "done") return this;
    clearTimeout(this._timers.hide);
    clearInterval(this._timers.cycle);
    if (immediate || reducedMotion()) { this._unmount(); return this; }
    this.state = "closing";
    this._root.querySelector(".backdrop").classList.remove("is-open");
    this._timers.close = setTimeout(() => this._unmount(), 300);
    return this;
  }

  /** Libère tout (à appeler au démontage d'un composant React/Vue/Angular). */
  destroy() {
    this.stop({ immediate: true });
    if (this._ctx && this._ctx.close) { this._ctx.close().catch(() => {}); this._ctx = null; }
  }

  /* ---------- interne ---------- */

  _t() {
    const o = this.options;
    const lang = o.locale === "auto"
      ? ((typeof document !== "undefined" && document.documentElement.lang) || (typeof navigator !== "undefined" && navigator.language) || "fr").slice(0, 2).toLowerCase()
      : o.locale;
    return { ...(I18N[lang] || I18N.en), ...(o.texts || {}) };
  }

  _mount() {
    const o = this.options;
    const host = document.createElement("div");
    host.setAttribute("data-litha-coffee-loader", "");
    if (o.container) host.setAttribute("data-contained", "");
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = "<style>" + CSS + "</style>" + TEMPLATE;
    this._host = host;
    this._root = root;
    this._prevFocus = document.activeElement;
    (o.container || document.body).appendChild(host);

    this._inerted = [];
    if (!o.container) {
      for (const el of document.body.children) {
        if (el !== host && !el.inert) { el.inert = true; this._inerted.push(el); }
      }
    }

    const q = (s) => root.querySelector(s);
    const dialog = q(".dialog");
    q(".close").addEventListener("click", () => this.stop());
    q(".enjoy").addEventListener("click", () => this.stop());
    q(".backdrop").addEventListener("mousedown", (e) => {
      if (e.target === e.currentTarget && this.options.dismissible) this.stop();
    });
    dialog.addEventListener("keydown", (e) => this._onKey(e));
    dialog.focus();
    requestAnimationFrame(() => { const b = q(".backdrop"); if (b) b.classList.add("is-open"); });
  }

  _unmount() {
    clearTimeout(this._timers.close);
    clearTimeout(this._timers.hide);
    clearInterval(this._timers.cycle);
    if (this._host) this._host.remove();
    for (const el of this._inerted || []) el.inert = false;
    const prev = this._prevFocus;
    this._host = this._root = this._inerted = this._prevFocus = null;
    this.state = "idle";
    this.progress = null;
    if (prev && prev.isConnected && typeof prev.focus === "function") prev.focus();
    if (this.options.onStop) this.options.onStop();
  }

  _onKey(e) {
    if (e.key === "Escape" && this.options.dismissible) { e.preventDefault(); this.stop(); return; }
    if (e.key !== "Tab") return;
    const btns = [...this._root.querySelectorAll("button:not([hidden])")];
    e.preventDefault();
    if (!btns.length) { this._root.querySelector(".dialog").focus(); return; }
    const i = btns.indexOf(this._root.activeElement);
    const next = e.shiftKey ? (i <= 0 ? btns.length - 1 : i - 1) : (i === btns.length - 1 ? 0 : i + 1);
    btns[next].focus();
  }

  _render() {
    const o = this.options, t = this._t(), c = o.colors;
    const d = DRINKS[o.drink] || DRINKS.espresso;
    const h = this._host, q = (s) => this._root.querySelector(s);
    const vars = {
      "--lcl-backdrop": c.backdrop || "rgba(24,14,9,.82)",
      "--lcl-card": c.card || "#2d1b12",
      "--lcl-text": c.text || "#fff7ed",
      "--lcl-muted": c.muted || "#e7d5c3",
      "--lcl-machine": c.machine || "#c2410c",
      "--lcl-machine-dark": c.machineDark || "#7c2d12",
      "--lcl-cup": c.cup || "#fff7ed",
      "--lcl-liquid": c.liquid || d.liquid,
      "--lcl-foam": c.foam || d.foam,
      "--lcl-accent": c.accent || "#fdba74",
      "--lcl-bean": c.bean || "#a0643a",
      "--cup-h": d.cup + "px",
      "--max": String(d.fill),
      "--foam-h": d.foamH + "px"
    };
    for (const k in vars) h.style.setProperty(k, vars[k]);
    q(".title").textContent = (t.drinks && t.drinks[o.drink]) || o.drink;
    q(".dialog").setAttribute("aria-label", t.loading);
    q(".bar").setAttribute("aria-label", t.loading);
    q(".close").setAttribute("aria-label", t.close);
    q(".close").hidden = !o.dismissible;
    q(".enjoy").textContent = t.enjoy;
    q(".steam").hidden = !o.steam;
    q(".beans").hidden = !o.beans;
    if (this.state === "done") q(".msg").textContent = t.ready;
    this._paint();
  }

  _paint() {
    const t = this._t(), p = this.progress, det = p !== null;
    const dialog = this._root.querySelector(".dialog"), bar = this._root.querySelector(".bar");
    dialog.classList.toggle("indet", !det && this.state === "loading");
    dialog.classList.toggle("done", this.state === "done");
    dialog.style.setProperty("--p", det ? String(p / 100) : "0");
    if (det) bar.setAttribute("aria-valuenow", String(Math.round(p))); else bar.removeAttribute("aria-valuenow");
    this._root.querySelector(".bar-fill").style.width = det ? p + "%" : "";
    this._root.querySelector(".pct").textContent = det ? t.percent(Math.round(p)) : "";
    this._root.querySelector(".enjoy").hidden = !(this.state === "done" && !this.options.autoHide);
  }

  _cycle() {
    clearInterval(this._timers.cycle);
    const o = this.options, msg = this._root.querySelector(".msg");
    if (o.message) { msg.textContent = o.message; return; }
    const list = o.messages || this._t().messages || [];
    if (!list.length) { msg.textContent = ""; return; }
    let i = 0;
    msg.textContent = list[0];
    if (list.length > 1) {
      this._timers.cycle = setInterval(() => { i = (i + 1) % list.length; msg.textContent = list[i]; }, o.messageInterval);
    }
  }

  _complete() {
    clearInterval(this._timers.cycle);
    this.state = "done";
    this.progress = 100;
    this._root.querySelector(".msg").textContent = this._t().ready;
    this._paint();
    if (this.options.sound) this._chime();
    if (this.options.onComplete) this.options.onComplete();
    if (this.options.autoHide) this._timers.hide = setTimeout(() => this.stop(), this.options.readyDelay);
    else this._root.querySelector(".enjoy").focus();
  }

  _chime() {
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      const ctx = this._ctx || (this._ctx = new A());
      [660, 880].forEach((f, i) => {
        const osc = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + i * 0.16;
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
        osc.connect(g).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.4);
      });
    } catch (_) { /* son indisponible : sans conséquence */ }
  }
}


return { CoffeeLoader: CoffeeLoader, DRINKS: DRINKS, default: CoffeeLoader };
});
