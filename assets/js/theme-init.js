/* Appliqué avant l'affichage pour éviter le flash de thème. Lit uniquement le stockage du navigateur. */
(function () {
    try {
        var get = function (k) { return localStorage.getItem(k) || sessionStorage.getItem(k); };
        var theme = get("nuit2026_theme");
        if (!theme && window.matchMedia("(prefers-color-scheme: dark)").matches) theme = "dark";
        if (theme === "dark") document.documentElement.setAttribute("data-theme", "dark");
        if (get("nuit2026_large_font") === "1") document.documentElement.classList.add("large-font");
    } catch (e) { /* stockage indisponible : thème par défaut */ }
})();
