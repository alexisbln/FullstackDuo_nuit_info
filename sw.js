const CACHE_NAME = "musee-2026-v11";

const IMAGES = [
    "1950.png", "1957.png", "1960.png", "1969.png", "1980.png", "1981.png", "1987.png", "1989.png", "1994.png", "2006.png", "2012.png", "2014.png", "2015.png", "2016a.png", "2016b.png", "2020.png", "2020b.png", "2021.png", "2022a.png", "2022b.png", "2023.png", "2024.png", "2025.png", "2026a.png", "2026b.png", "2026c.png", "2026d.png", "2028.png", "2029.png", "2030a.png", "2030b.png", "2032.png", "2034.png", "2038.png", "2042.png", "2046a.png", "2046b.png", "bonus.png", "decathlon.png"
].map((f) => "./assets/img/" + f);

const ASSETS_TO_CACHE = [
    "./",
    "./index.php",
    "./mentions-legales.php",
    "./produit.php",
    "./assets/css/produit.css",
    "./assets/js/produit.js",
    "./catalogue/velo.json",
    "./catalogue/chaussettes.json",
    "./assets/css/style.css",
    "./assets/js/app.js",
    "./assets/js/coffee-loader.umd.js",
    "./assets/js/litha-demo.js",
    "./litha-demo.html",
    "./assets/js/theme-init.js",
    ...IMAGES
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) =>
            /* allSettled : un fichier absent (ex. produit.php pas encore livré) n'empêche pas l'installation */
            Promise.allSettled(ASSETS_TO_CACHE.map((asset) => cache.add(asset)))
        )
    );
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
        )
    );
    self.clients.claim();
});

/* Cache d'abord, réseau en arrière-plan (fonctionne aussi avec une connexion très dégradée).
   Le serveur reçoit toujours la requête de mise à jour quand le réseau répond. */
self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;
    if (url.pathname.includes("/api/") || url.pathname.endsWith("/stats.php")) return; /* toujours en direct */

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(event.request, { ignoreSearch: true });

        const network = fetch(event.request).then((response) => {
            if (response.ok) cache.put(event.request, response.clone()); /* on ne met jamais en cache une erreur */
            return response;
        });

        if (cached) {
            event.waitUntil(network.catch(() => {}));
            return cached;
        }

        try {
            return await network;
        } catch (_) {
            return (await cache.match("./index.php")) || Response.error();
        }
    })());
});
