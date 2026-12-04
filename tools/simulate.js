/* Simulation d'équilibrage du Casino du Temps.
   Charge le VRAI code de assets/js/app.js dans un faux navigateur (aucune dépendance) et ouvre des paquets avec openPack().
   Usage : node tools/simulate.js [chemin/vers/app.js]  (par défaut : assets/js/app.js) */
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const file = process.argv[2] || path.join(__dirname, "..", "assets", "js", "app.js");
const code = fs.readFileSync(file, "utf8");

function makeStorage() {
    const m = new Map();
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() };
}
const sandbox = {
    console, Math, Date, JSON, Set, Map, Object, Array, Number, String, Boolean, parseInt, parseFloat, isNaN, Promise,
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    localStorage: makeStorage(), sessionStorage: makeStorage(),
    navigator: {},
    performance: { now: () => 0 }
};
sandbox.window = sandbox;
sandbox.window.matchMedia = () => ({ matches: true }); /* reduced motion : pas d'animation, tirage immédiat */
sandbox.document = {
    addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    documentElement: { classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, lang: "fr" },
    activeElement: null, body: { hasAttribute: () => false }
};
vm.createContext(sandbox);
vm.runInContext(code + `
;globalThis.__sim = {
  MUSEUM_EXHIBITS, ROOMS, getTokens, setTokens, getCollection, ownedCount, getProfile, openPack, wheelOdds, WHEEL_SEGMENTS,
  getCasino: () => casinoPack, resetState: () => { localStorage.clear(); sessionStorage.clear(); casinoPack = null; casinoBet = null; casinoAdvice = null; casinoBooster = "mix"; },
  setBooster: (b) => { casinoBooster = b; },
  flipAll: () => { if (casinoPack) casinoPack.cards.forEach((_, i) => casinoPack.flipped.add(i)); }, /* le joueur retourne les cartes : le paquet suivant peut s'ouvrir */
  adviceViews: () => adviceView(casinoAdvice, selectedBooster()),
  betGain, packStats, selectedBooster, newAdvice
};`, sandbox);
const S = sandbox.__sim;

const RUNS = Number(process.env.RUNS) || 60;
const START = 10, READ = S.MUSEUM_EXHIBITS.length, STAMPS = 12; /* 10 jetons de départ + 1 par fiche lue + 4 par tampon (3 tampons) */
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

/* A. Combien de paquets « mix » pour compléter l'album, avec des jetons illimités ? */
const packsToComplete = [];
const legendPerPack = [];
for (let r = 0; r < RUNS; r++) {
    S.resetState();
    S.setTokens(1e6);
    let n = 0;
    while (S.ownedCount() < S.MUSEUM_EXHIBITS.length && n < 200) {
        S.setBooster("mix");
        S.openPack();
        const p = S.getCasino();
        legendPerPack.push(p.jackpot ? 1 : 0);
        S.flipAll();
        n++;
    }
    packsToComplete.push(n);
}
packsToComplete.sort((a, b) => a - b);

/* B. Une session « correcteur » : 10 + 20 fiches + 12 de tampons = 42 jetons, uniquement des paquets mix à 5 jetons */
const ownedEnd = [], legendSession = [];
for (let r = 0; r < RUNS; r++) {
    S.resetState();
    S.setTokens(START + READ + STAMPS);
    let legend = false;
    while (S.getTokens() >= 5) {
        S.setBooster("mix");
        S.openPack();
        if (S.getCasino().jackpot) legend = true;
        S.flipAll();
    }
    ownedEnd.push(S.ownedCount());
    legendSession.push(legend ? 1 : 0);
}

/* C. Le conseil du croupier ne désigne jamais une salle refusée */
let checked = 0, bad = 0, bluffs = 0;
/* version fiable : on réutilise l'aléa du jeu */
for (let r = 0; r < Math.max(40, RUNS); r++) {
    S.resetState();
    S.setTokens(1e6);
    for (let i = 0; i < (r % 8); i++) { S.openPack(); S.flipAll(); }
    for (const b of ["mix", "mobilite", "sport", "energie", "numerique"]) {
        S.setBooster(b);
        S.newAdvice();
        const v = S.adviceViews();
        checked++;
        if (v.said && !v.open.includes(v.said)) bad++;
        if (v.bluff) bluffs++;
    }
}

/* D. Roue : espérance en jetons selon le niveau de jetons du joueur */
const wheelEV = {};
[0, 3, 6, 10, 30].forEach((tok) => {
    S.resetState(); S.setTokens(tok);
    const o = S.wheelOdds();
    wheelEV[tok] = o.reduce((a, x) => a + x.p * (x.tokens + x.free * 4), 0);
});

const pct = (x) => (x * 100).toFixed(1).replace(".", ",") + " %";
console.log("=== Simulation d'équilibrage (" + RUNS + " parties, code réel de app.js) ===");
console.log("Paquets pour compléter l'album (jetons illimités) : moyenne " + mean(packsToComplete).toFixed(1) + ", médiane " + packsToComplete[Math.floor(RUNS / 2)] + ", 90e centile " + packsToComplete[Math.floor(RUNS * 0.9)]);
console.log("Part des paquets contenant une légendaire (tous états confondus) : " + pct(mean(legendPerPack)));
console.log("Session type (42 jetons = " + Math.floor(42 / 5) + " paquets mix) : album rempli en moyenne à " + mean(ownedEnd).toFixed(1) + " / " + S.MUSEUM_EXHIBITS.length + ", au moins une légendaire dans " + pct(mean(legendSession)) + " des sessions");
console.log("Conseils vérifiés : " + checked + ", conseils sur une salle refusée : " + bad + ", bluffs : " + pct(bluffs / checked));
console.log("Gain moyen de la roue (en jetons, booster gratuit = 4) selon vos jetons : " + Object.entries(wheelEV).map(([k, v]) => k + " → " + v.toFixed(2)).join(" · "));
if (bad > 0) process.exitCode = 1;
