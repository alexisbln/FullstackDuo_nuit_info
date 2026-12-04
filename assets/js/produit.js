(() => {
    const TECH_TERMS = [
        "sram", "1x12", "apex", "6061", "6069", "carbone",
        "tubeless", "axe traversant", "12x142", "12x100",
        "cassette", "plateau", "elasthanne", "polyamide",
        "polyester", "coton", "bouclette", "tige", "renfort",
        "geometrie", "poids", "composition", "aluminium", "alu", "spec", "rs 100"
    ];

    const form = document.getElementById("search-form");
    const input = document.getElementById("search-input");
    const personaLabel = document.getElementById("persona-label");
    const emptyState = document.getElementById("empty-state");
    const modal = document.getElementById("product-modal");
    const modalContent = document.getElementById("modal-content");
    const modalClose = document.getElementById("modal-close");
    const catalogContainer = document.querySelector(".catalog-container");

    let viewMode = "simple"; // "simple" (noob) | "expert" (pro)
    let activeCategory = "all"; // "all" | "gear" | "apparel"
    let manualOverride = false;
    let cleanReadingMode = false;
    let cartCount = 0;
    let cartTotal = 0;

    const jsonStore = {
        velo: [],
        chaussettes: [],
        musee: [],
        byTitle: new Map()
    };

    // --- Contrôles d'en-tête ---
    const headerInner = document.querySelector(".site-header__inner");

    let modeBtn = document.getElementById("mode-toggle-btn");
    if (!modeBtn && form) {
        modeBtn = document.createElement("button");
        modeBtn.type = "button";
        modeBtn.id = "mode-toggle-btn";
        modeBtn.className = "mode-toggle-btn";
        form.insertAdjacentElement("afterend", modeBtn);
    }

    let focusBtn = document.getElementById("focus-mode-btn");
    if (!focusBtn && modeBtn) {
        focusBtn = document.createElement("button");
        focusBtn.type = "button";
        focusBtn.id = "focus-mode-btn";
        focusBtn.className = "mode-toggle-btn focus-toggle-btn";
        focusBtn.textContent = "Lecture épurée";
        modeBtn.insertAdjacentElement("afterend", focusBtn);
    }

    let cartBadge = document.getElementById("live-cart-pill");
    if (!cartBadge && headerInner) {
        cartBadge = document.createElement("button");
        cartBadge.type = "button";
        cartBadge.id = "live-cart-pill";
        cartBadge.className = "live-cart-pill";
        cartBadge.textContent = "Panier · 0 (0,00 €)";
        headerInner.appendChild(cartBadge);
    }

    // --- Hero éditorial + barre de filtres (créés proprement si absents) ---
    let heroSection = document.getElementById("editorial-hero");
    if (!heroSection && catalogContainer) {
        heroSection = document.createElement("section");
        heroSection.id = "editorial-hero";
        heroSection.className = "editorial-hero";
        heroSection.innerHTML = `
            <div class="editorial-hero__inner">
                <div class="editorial-hero__copy">
                    <span class="editorial-hero__eyebrow">Sélection Sport &amp; Terrain</span>
                    <h1 class="editorial-hero__title">L'équipement juste, pensé pour rouler et durer.</h1>
                    <p class="editorial-hero__subtitle">
                        Passez d'une lecture guidée pour débuter à une fiche technique complète pour la performance, avec options lots, Seconde Vie et archives sportives.
                    </p>
                </div>
                <div class="editorial-hero__stats">
                    <div class="hero-stat">
                        <strong>-25 %</strong>
                        <span>Option Seconde Vie</span>
                    </div>
                    <div class="hero-stat">
                        <strong>8,3 / 10</strong>
                        <span>Indice réparabilité</span>
                    </div>
                </div>
            </div>
            <div class="editorial-toolbar" role="toolbar" aria-label="Filtres d'univers">
                <div class="filter-pills" id="category-filter-pills">
                    <button type="button" class="filter-pill is-active" data-cat="all">Tout le catalogue</button>
                    <button type="button" class="filter-pill" data-cat="gear">Vélos &amp; Châssis</button>
                    <button type="button" class="filter-pill" data-cat="apparel">Textile &amp; Chaussettes</button>
                </div>
                <div class="editorial-story-banner" id="museum-story-banner">
                    <strong>Archive &amp; Culture :</strong> Chargement des récits sportifs…
                </div>
            </div>
        `;
        catalogContainer.parentNode.insertBefore(heroSection, catalogContainer);
    }

    // --- Utilitaires ---
    function getCards() {
        return Array.from(document.querySelectorAll(".product-card"));
    }

    function normalizeText(str) {
        return String(str || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    }

    function escapeHTML(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function hasTechTerm(rawQuery) {
        const clean = normalizeText(rawQuery);
        if (!clean) return false;
        return TECH_TERMS.some((term) => clean.includes(normalizeText(term)));
    }

    function parsePriceNumber(priceText) {
        const cleaned = String(priceText || "")
            .replace(",", ".")
            .replace(/[^\d.]/g, "");
        const num = parseFloat(cleaned);
        return Number.isFinite(num) ? num : 0;
    }

    function formatEuro(amount) {
        return `${amount.toFixed(2).replace(".", ",")} €`;
    }

    function updateCartPill() {
        if (!cartBadge) return;
        cartBadge.textContent = `Panier · ${cartCount} (${formatEuro(cartTotal)})`;
        cartBadge.classList.toggle("has-items", cartCount > 0);
    }

    function addToCart(amount, qty = 1) {
        cartCount += qty;
        cartTotal += amount;
        updateCartPill();
    }

    function isGearProduct(card) {
        const text = normalizeText(`${card.textContent || ""} ${card.dataset.search || ""}`);
        return ["velo", "gravel", "vtt", "route", "cadre", "sram", "1x12", "carbone", "6061"]
            .some((k) => text.includes(k));
    }

    // --- Lecture & exploitation des JSON ---
    function flattenJSON(obj, prefix = "", out = []) {
        if (obj === null || obj === undefined) return out;
        if (Array.isArray(obj)) {
            obj.forEach((item, idx) => {
                if (typeof item === "object" && item !== null) {
                    flattenJSON(item, `${prefix}[${idx}]`, out);
                } else {
                    out.push([`${prefix} #${idx + 1}`, String(item)]);
                }
            });
            return out;
        }
        if (typeof obj === "object") {
            Object.entries(obj).forEach(([k, v]) => {
                const key = prefix ? `${prefix}.${k}` : k;
                if (typeof v === "object" && v !== null) {
                    flattenJSON(v, key, out);
                } else {
                    out.push([key, String(v)]);
                }
            });
            return out;
        }
        out.push([prefix || "valeur", String(obj)]);
        return out;
    }

    function extractItemsFromJSONData(data) {
        if (Array.isArray(data)) return data;
        if (data && typeof data === "object") {
            for (const key of ["products", "produits", "items", "velos", "chaussettes", "archives", "oeuvres", "data"]) {
                if (Array.isArray(data[key])) return data[key];
            }
            return [data];
        }
        return [];
    }

    function findMatchingJSONRecord(card) {
        const title = normalizeText(card.querySelector(".product-card__title")?.textContent || "");
        if (title && jsonStore.byTitle.has(title)) {
            return jsonStore.byTitle.get(title);
        }
        const gear = isGearProduct(card);
        const pool = gear ? jsonStore.velo : jsonStore.chaussettes;
        if (!pool.length) return null;

        const match = pool.find((entry) => {
            const candidateName = normalizeText(entry.nom || entry.titre || entry.name || entry.title || entry.webLabel || "");
            return candidateName && (title.includes(candidateName) || candidateName.includes(title));
        });
        return match || null;
    }

    function getMuseumStoryForCard(card) {
        if (!jsonStore.musee.length) {
            return isGearProduct(card)
                ? "Héritage Atelier : des premières géométries polyvalentes jusqu'aux cadres conçus pour allier rendement et stabilité."
                : "Héritage Textile : un tricotage ciblé pensé pour limiter les frottements et garder le pied sec sur la durée.";
        }
        const gear = isGearProduct(card);
        const idx = gear ? 0 : Math.min(1, jsonStore.musee.length - 1);
        const item = jsonStore.musee[idx];
        const titre = item.titre || item.title || item.nom || "Archive Musée";
        const desc = item.description || item.resume || item.histoire || item.texte || "";
        return desc ? `${titre} — ${desc}` : String(titre);
    }

    function refreshMuseumBanner() {
        const banner = document.getElementById("museum-story-banner");
        if (!banner) return;
        if (jsonStore.musee.length) {
            const item = jsonStore.musee[0];
            const titre = item.titre || item.title || item.nom || "Collection Musée";
            const desc = item.description || item.resume || item.histoire || "";
            banner.innerHTML = `<strong>Archive &amp; Culture (${escapeHTML(titre)}) :</strong> ${escapeHTML(desc || "Pièces et repères issus de la mémoire du sport.")}`;
        } else {
            banner.innerHTML = `<strong>Esprit Terrain :</strong> Équipement conçu pour la pratique réelle, du premier tour de roue à l'entraînement régulier.`;
        }
    }

    // --- Visuels produits (prêts à remplacer par de vraies photos via JSON ou data-image) ---
    function renderProductVisualHTML(card, jsonRecord, isModal = false) {
        const title = card.querySelector(".product-card__title")?.textContent?.trim() || "Produit";
        const gear = isGearProduct(card);
        const imgUrl =
            jsonRecord?.image ||
            jsonRecord?.photo ||
            jsonRecord?.visuel ||
            jsonRecord?.img ||
            card.dataset.image ||
            "";

        const badgeLabel = gear ? "Cycle & Terrain" : "Textile Technique";

        if (imgUrl && typeof imgUrl === "string" && (imgUrl.startsWith("http") || imgUrl.startsWith("/") || imgUrl.startsWith("./") || imgUrl.startsWith("assets/") || imgUrl.startsWith("data/"))) {
            return `
                <div class="product-visual ${isModal ? "product-visual--modal" : ""}">
                    <span class="product-visual__badge">${escapeHTML(badgeLabel)}</span>
                    <img src="${escapeHTML(imgUrl)}" alt="${escapeHTML(title)}" loading="lazy" />
                </div>
            `;
        }

        const svgScene = gear
            ? `
                <svg viewBox="0 0 400 170" class="product-visual__svg" role="img" aria-label="${escapeHTML(title)}">
                    <defs>
                        <linearGradient id="bgCycle" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stop-color="#e6f2fc"/>
                            <stop offset="100%" stop-color="#cde4f8"/>
                        </linearGradient>
                    </defs>
                    <rect width="400" height="170" rx="12" fill="url(#bgCycle)"/>
                    <path d="M0 132 Q120 118 220 128 T400 122 L400 170 L0 170 Z" fill="#dbeafe"/>
                    <circle cx="112" cy="112" r="32" fill="none" stroke="#0b2545" stroke-width="5"/>
                    <circle cx="288" cy="112" r="32" fill="none" stroke="#0b2545" stroke-width="5"/>
                    <path d="M112 112 L176 112 L236 68 L158 68 Z" fill="none" stroke="#0077c8" stroke-width="6.5" stroke-linejoin="round"/>
                    <line x1="236" y1="68" x2="288" y2="112" stroke="#0077c8" stroke-width="6.5" stroke-linecap="round"/>
                    <line x1="158" y1="68" x2="176" y2="112" stroke="#0077c8" stroke-width="5" stroke-linecap="round"/>
                    <path d="M142 68 L174 68" stroke="#0b2545" stroke-width="6" stroke-linecap="round"/>
                    <path d="M224 54 L244 54 L256 70" fill="none" stroke="#0b2545" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `
            : `
                <svg viewBox="0 0 400 170" class="product-visual__svg" role="img" aria-label="${escapeHTML(title)}">
                    <defs>
                        <linearGradient id="bgSock" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stop-color="#ebf4fc"/>
                            <stop offset="100%" stop-color="#d5e8fa"/>
                        </linearGradient>
                    </defs>
                    <rect width="400" height="170" rx="12" fill="url(#bgSock)"/>
                    <circle cx="205" cy="85" r="56" fill="#ffffff" opacity="0.65"/>
                    <path d="M155 32 L198 32 L198 98 C198 113 218 115 242 115 C256 115 264 123 264 132 C264 140 255 144 240 144 L182 144 C164 144 155 132 155 112 Z" fill="#0077c8"/>
                    <path d="M155 32 L198 32 L198 50 L155 50 Z" fill="#0b2545"/>
                    <path d="M155 102 L198 102 L198 116 L155 116 Z" fill="#38bdf8"/>
                </svg>
            `;

        return `
            <div class="product-visual ${isModal ? "product-visual--modal" : ""}">
                <span class="product-visual__badge">${escapeHTML(badgeLabel)}</span>
                ${svgScene}
            </div>
        `;
    }

    function decorateCardsWithVisualsAndJSON() {
        getCards().forEach((card) => {
            const record = findMatchingJSONRecord(card);
            if (record) {
                card.dataset.jsonRaw = JSON.stringify(record);
            }
            if (!card.querySelector(".product-visual")) {
                const visualHTML = renderProductVisualHTML(card, record, false);
                const topEl = card.querySelector(".product-card__top");
                if (topEl) {
                    topEl.insertAdjacentHTML("afterend", visualHTML);
                } else {
                    card.insertAdjacentHTML("afterbegin", visualHTML);
                }
            }
        });
    }

    async function loadJSONCatalogs() {
        const endpoints = [
            { key: "velo", url: "./catalogue/velo.json" },
            { key: "chaussettes", url: "./catalogue/chaussettes.json" },
            { key: "musee", url: "./catalogue/musee.json" }
        ];

        await Promise.all(
            endpoints.map(async ({ key, url }) => {
                try {
                    const res = await fetch(url, { cache: "no-store" });
                    if (!res.ok) return;
                    const raw = await res.json();
                    const items = extractItemsFromJSONData(raw);
                    jsonStore[key] = items;
                    items.forEach((item) => {
                        const label = normalizeText(item.nom || item.titre || item.name || item.title || item.webLabel || "");
                        if (label) {
                            jsonStore.byTitle.set(label, item);
                        }
                    });
                } catch (_) {
                    // ignore
                }
            })
        );

        refreshMuseumBanner();
        decorateCardsWithVisualsAndJSON();
        runSearch(input ? input.value : "");
    }

    // --- Spécifications techniques ---
    function extractSpecsFromCard(card) {
        const rawJson = card.dataset.techSpecs || "{}";
        try {
            const parsed = JSON.parse(rawJson);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                return Object.entries(parsed).filter(([, v]) => String(v ?? "").trim() !== "");
            }
        } catch (_) {
            // ignore
        }

        const rows = [];
        card.querySelectorAll(".product-card__tech dl > div").forEach((row) => {
            const dt = row.querySelector("dt")?.textContent?.trim();
            const dd = row.querySelector("dd")?.textContent?.trim();
            if (dt && dd) rows.push([dt, dd]);
        });
        return rows;
    }

    function detectKeywordsInText(text) {
        const clean = normalizeText(text);
        return TECH_TERMS.filter((term) => clean.includes(normalizeText(term))).slice(0, 6);
    }

    function renderTechBlockHTML(card) {
        const specs = extractSpecsFromCard(card);
        const fullText = `${card.textContent || ""} ${card.dataset.techSpecs || ""} ${card.dataset.jsonRaw || ""}`;
        const keywords = detectKeywordsInText(fullText);

        const chipsHTML = keywords.length
            ? `<div class="tech-chips">${keywords.map((k) => `<span class="tech-chip">${escapeHTML(k)}</span>`).join("")}</div>`
            : "";

        if (specs.length === 0) {
            return `${chipsHTML}<p class="product-card__tech-empty">Aucune donnée technique structurée.</p>`;
        }

        const rowsHTML = specs
            .map(([k, v]) => `
                <div class="tech-row">
                    <dt>${escapeHTML(k)}</dt>
                    <dd>${escapeHTML(v)}</dd>
                </div>
            `)
            .join("");

        return `${chipsHTML}<dl class="tech-grid">${rowsHTML}</dl>`;
    }

    function renderJSONInspectorHTML(card) {
        let parsed = null;
        if (card.dataset.jsonRaw) {
            try {
                parsed = JSON.parse(card.dataset.jsonRaw);
            } catch (_) {
                parsed = null;
            }
        }
        if (!parsed && card.dataset.techSpecs) {
            try {
                parsed = JSON.parse(card.dataset.techSpecs);
            } catch (_) {
                parsed = null;
            }
        }

        const flatEntries = parsed ? flattenJSON(parsed).slice(0, 12) : [];
        const rows = flatEntries.length
            ? `<dl class="json-kv-list">${flatEntries.map(([k, v]) => `<div><dt>${escapeHTML(k)}</dt><dd>${escapeHTML(v)}</dd></div>`).join("")}</dl>`
            : `<p class="json-inspector__empty">Données issues du catalogue chargé.</p>`;

        const museumNote = getMuseumStoryForCard(card);

        return `
            <details class="product-modal__section eco-secondary-block json-inspector">
                <summary>Fiche JSON &amp; Récit Musée</summary>
                <p class="json-museum-story">${escapeHTML(museumNote)}</p>
                ${rows}
            </details>
        `;
    }

    // --- Adaptation Noob vs Pro ---
    function getLevelAdaptationHTML(card, baseSummary, activeLevel) {
        const gear = isGearProduct(card);
        const isExpertLevel = activeLevel === "expert";
        const badgeText = isExpertLevel ? "EXPERT" : "DÉBUTANT";

        if (isExpertLevel) {
            const proBullets = gear
                ? [
                    "Architecture & rendement : lecture orientée rigidité, transfert de puissance et précision.",
                    "Standards & montage : vérification des axes, entraxes, monte pneumatique et étagement.",
                    "Spécifications détaillées : tableau complet disponible ci-dessous."
                ]
                : [
                    "Composition & tricotage : équilibre des fibres, maintien de la tige et tenue à l'abrasion.",
                    "Ergonomie d'effort : densité de bouclette ciblée sur les zones d'appui.",
                    "Durabilité en usage : stabilité dimensionnelle après sorties longues et lavages répétés."
                ];

            return `
                <div class="ai-level-box ai-level-box--expert">
                    <div class="ai-level-box__top">
                        <div class="ai-level-box__title">
                            <span class="level-pill level-pill--expert">${badgeText}</span>
                            <strong>Lecture expert</strong>
                        </div>
                        <div class="eco-choices" id="ai-level-choices">
                            <button type="button" class="eco-choice" data-ai-level="simple">Débutant</button>
                            <button type="button" class="eco-choice is-selected" data-ai-level="expert">Expert</button>
                        </div>
                    </div>
                    <p class="product-modal__summary" id="ai-adapted-summary"><strong>Analyse technique :</strong> ${escapeHTML(baseSummary)}</p>
                    <ul class="level-points level-points--expert">
                        ${proBullets.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}
                    </ul>
                    <p class="ai-insight" id="ai-guidance-note"><strong>Repère expert :</strong> Précision matérielle, compatibilité et constance sur la durée.</p>
                </div>
            `;
        }

        const noobSummary = gear
            ? "Conçu pour prendre la route ou les chemins sereinement dès les premières sorties, sans réglages complexes."
            : "Pensé pour offrir un confort immédiat, un enfilage agréable et un entretien simple au quotidien.";

        const noobBullets = gear
            ? [
                "Prise en main naturelle : comportement rassurant et commandes faciles à apprivoiser.",
                "Simplicité d'usage : idéal pour rouler sans jargon technique dès le départ.",
                "Accompagnement complet : choix de taille guidé et préparation atelier incluse."
            ]
            : [
                "Confort dès la 1re minute : toucher doux et maintien sans point de compression.",
                "Entretien sans contrainte : adapté à un usage régulier et à un lavage simple.",
                "Achat malin : formats lots et option Seconde Vie (-25 %) transparents."
            ];

        return `
            <div class="ai-level-box ai-level-box--simple">
                <div class="ai-level-box__top">
                    <div class="ai-level-box__title">
                        <span class="level-pill level-pill--simple">${badgeText}</span>
                        <strong>Lecture Débutant</strong>
                    </div>
                    <div class="eco-choices" id="ai-level-choices">
                        <button type="button" class="eco-choice is-selected" data-ai-level="simple">Débutant</button>
                        <button type="button" class="eco-choice" data-ai-level="expert">Expert</button>
                    </div>
                </div>
                <p class="product-modal__summary" id="ai-adapted-summary"><strong>En clair :</strong> ${escapeHTML(noobSummary)}</p>
                <ul class="level-points level-points--simple">
                    ${noobBullets.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}
                </ul>
                <p class="ai-insight" id="ai-guidance-note"><strong>Repère débutant :</strong> Confort, simplicité et choix rassurant sans jargon.</p>
            </div>
        `;
    }

    function getDetailsSectionHTML(activeLevel, perksHTML, techHTML) {
        if (activeLevel === "expert") {
            return `<div class="product-modal__section product-modal__tech"><h3>Spécifications techniques</h3>${techHTML}</div>`;
        }
        return perksHTML ? `<div class="product-modal__section"><h3>Points essentiels</h3>${perksHTML}</div>` : "";
    }

    // --- Avis clients ---
    function getReviewsForCard(card) {
        const gear = isGearProduct(card);
        if (gear) {
            return [
                {
                    level: "simple",
                    author: "Camille · Débutante gravel",
                    rating: "5/5",
                    comment: "Très rassurant sur chemins blancs et pistes cyclables, passage de vitesses intuitif."
                },
                {
                    level: "expert",
                    author: "Julien · Cycliste régulier",
                    rating: "4,5/5",
                    comment: "Bonne réactivité du train avant, étagement cohérent sur faux-plats et relances."
                }
            ];
        }

        return [
            {
                level: "simple",
                author: "Léa · Pratique loisir",
                rating: "5/5",
                comment: "Confortables dès la première séance, ne glissent pas et tiennent bien après plusieurs lavages."
            },
            {
                level: "expert",
                author: "Marc · Entraînement intensif",
                rating: "4,5/5",
                comment: "Bouclette efficace sous la voûte plantaire et l'avant-pied, bon maintien de la tige."
            }
        ];
    }

    function renderReviewsListHTML(reviews, filter) {
        const filtered = filter === "all"
            ? reviews
            : reviews.filter((r) => r.level === filter);

        return filtered.map((r) => `
            <article class="review-item">
                <div class="review-item__head">
                    <strong>${escapeHTML(r.author)}</strong>
                    <span class="review-item__badge">${r.level === "expert" ? "Avis expert" : "Avis débutant"} · ${escapeHTML(r.rating)}</span>
                </div>
                <p>${escapeHTML(r.comment)}</p>
            </article>
        `).join("");
    }

    // --- Recommandations complémentaires ---
    function getRecommendedCards(currentCard) {
        const currentIsGear = isGearProduct(currentCard);
        const allOthers = getCards().filter((c) => c !== currentCard);

        const complementary = allOthers.filter((c) => isGearProduct(c) !== currentIsGear);
        const fallbackOthers = allOthers.filter((c) => isGearProduct(c) === currentIsGear);
        return [...complementary, ...fallbackOthers].slice(0, 2);
    }

    function getAccessoriesHTML(currentCard) {
        const suggestions = getRecommendedCards(currentCard);
        if (suggestions.length === 0) return "";

        const currentIsGear = isGearProduct(currentCard);
        const heading = currentIsGear
            ? "Compléter votre équipement (Textile & Chaussettes)"
            : "Associer avec un équipement sport";

        const items = suggestions.map((c, idx) => {
            const t = c.querySelector(".product-card__title")?.textContent?.trim() || "Produit";
            const p = c.querySelector(".product-card__price")?.textContent?.trim() || "";
            return `
                <button type="button" class="eco-accessory-btn" data-acc-index="${idx}">
                    <span>${escapeHTML(t)}</span>
                    <strong>${escapeHTML(p)}</strong>
                </button>
            `;
        }).join("");

        return `
            <div class="product-modal__section eco-secondary-block">
                <h3>${heading}</h3>
                <div class="eco-accessories">${items}</div>
            </div>
        `;
    }

    // --- Synthèse vocale ---
    function stopSpeech() {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }
    }

    function speakProduct(title, priceText, summary) {
        if (!("speechSynthesis" in window)) return;
        stopSpeech();
        const utter = new SpeechSynthesisUtterance(`${title}. Prix : ${priceText}. ${summary}`);
        utter.lang = "fr-FR";
        utter.rate = 1;
        window.speechSynthesis.speak(utter);
    }

    // --- Synchronisation UI & Filtrage ---
    function syncModeUI() {
        const isExpert = viewMode === "expert";
        document.body.classList.toggle("is-clean-reading", cleanReadingMode);

        if (modeBtn) {
            modeBtn.textContent = isExpert ? "Profil : Expert" : "Profil : Débutant";
            modeBtn.classList.toggle("is-expert", isExpert);
            modeBtn.setAttribute("aria-pressed", String(isExpert));
        }

        if (focusBtn) {
            focusBtn.classList.toggle("is-expert", cleanReadingMode);
            focusBtn.setAttribute("aria-pressed", String(cleanReadingMode));
            focusBtn.textContent = cleanReadingMode ? "Lecture épurée : ON" : "Lecture épurée";
        }

        getCards().forEach((card) => {
            const techSection = card.querySelector(".product-card__tech");
            const perksList = card.querySelector(".product-card__perks");

            card.setAttribute("data-mode", viewMode);
            card.setAttribute("data-persona", isExpert ? "expert" : "basique");

            if (techSection) {
                techSection.hidden = !isExpert;
                if (isExpert) {
                    techSection.innerHTML = `<h3>Spécifications techniques</h3>${renderTechBlockHTML(card)}`;
                }
            }

            if (perksList) {
                perksList.hidden = isExpert;
            }
        });
    }

    function runSearch(rawQuery) {
        const cleanQuery = normalizeText(rawQuery);
        const words = cleanQuery ? cleanQuery.split(/\s+/) : [];

        if (!manualOverride) {
            viewMode = hasTechTerm(rawQuery) ? "expert" : "simple";
        }

        const cards = getCards();
        let visibleCount = 0;

        cards.forEach((card) => {
            const gear = isGearProduct(card);
            const matchesCat =
                activeCategory === "all" ||
                (activeCategory === "gear" && gear) ||
                (activeCategory === "apparel" && !gear);

            const haystack = normalizeText(`${card.dataset.search || ""} ${card.dataset.techSpecs || ""} ${card.dataset.jsonRaw || ""}`);
            const matchesQuery = words.every((word) => haystack.includes(word));
            const matches = matchesCat && matchesQuery;

            card.hidden = !matches;

            if (matches) {
                visibleCount += 1;
            }
        });

        if (emptyState) {
            emptyState.hidden = visibleCount > 0;
        }

        if (personaLabel) {
            if (!cleanQuery) {
                personaLabel.textContent = viewMode === "expert" ? "Profil : Expert" : "Profil : Débutant";
            } else {
                personaLabel.textContent = `${visibleCount} résultat${visibleCount > 1 ? "s" : ""} · "${rawQuery.trim()}"`;
            }
        }

        syncModeUI();
    }

    // --- Modale produit ---
    function openProductSheet(card) {
        if (!modal || !modalContent) return;
        stopSpeech();

        const record = findMatchingJSONRecord(card);
        const brand = card.querySelector(".product-card__brand")?.textContent || "";
        const tag = card.querySelector(".tag")?.textContent || "";
        const title = card.querySelector(".product-card__title")?.textContent || "";
        const priceText = card.querySelector(".product-card__price")?.textContent || "0 €";
        const basePrice = parsePriceNumber(priceText);
        const summary = card.querySelector(".product-card__basic")?.textContent || "";
        const perksHTML = card.querySelector(".product-card__perks")?.outerHTML || "";
        const techHTML = renderTechBlockHTML(card);
        const gear = isGearProduct(card);
        const reviews = getReviewsForCard(card);
        let modalLevel = viewMode;
        let reviewFilter = "all";

        const accTargets = getRecommendedCards(card);
        const duoCard = accTargets[0] || null;
        const duoTitle = duoCard?.querySelector(".product-card__title")?.textContent?.trim() || "";
        const duoPriceNum = duoCard ? parsePriceNumber(duoCard.querySelector(".product-card__price")?.textContent || "0") : 0;

        const isSock = normalizeText(title).includes("chaussette");
        const variantBlockHTML = (!gear && !isSock) ? "" : gear
            ? `
                <div class="eco-atelier-box eco-secondary-block">
                    <strong>Préparation Atelier incluse :</strong> Contrôle complet, réglage transmission/freinage et accompagnement taille cadre.
                </div>
            `
            : `
                <div class="product-modal__section eco-secondary-block">
                    <h3>Formats &amp; lots</h3>
                    <div class="eco-choices" id="lot-choices">
                        <button type="button" class="eco-choice is-selected" data-mult="1" data-disc="0">Lot de 1</button>
                        <button type="button" class="eco-choice" data-mult="3" data-disc="0.15">Lot de 3 (-15 %)</button>
                        <button type="button" class="eco-choice" data-mult="5" data-disc="0.25">Lot de 5 (-25 %)</button>
                    </div>
                </div>
            `;

        const cardSizes = (() => { try { return JSON.parse(card.dataset.sizes || "[]"); } catch (_) { return []; } })();
        const sizeOptions = cardSizes.length ? cardSizes : gear
            ? ["S (1m60–1m68)", "M (1m68–1m76)", "L (1m76–1m84)", "XL (1m84+)"]
            : ["35–38", "39–42", "43–46", "47–50"];

        const sizeHTML = sizeOptions
            .map((sz, i) => `<button type="button" class="eco-choice ${i === (sizeOptions.length > 1 ? 1 : 0) ? "is-selected" : ""}" data-size="${escapeHTML(sz)}">${escapeHTML(sz)}</button>`)
            .join("");

        const accessoriesHTML = getAccessoriesHTML(card);
        const jsonInspectorHTML = renderJSONInspectorHTML(card);

        modalContent.innerHTML = `
            <div class="product-modal__header">
                <span class="product-modal__brand">${escapeHTML(brand)}</span>
                <span class="tag">${escapeHTML(tag)}</span>
                <span class="tag tag--mode" id="modal-mode-tag">${modalLevel === "expert" ? "EXPERT" : "DÉBUTANT"}</span>
            </div>
            <h2 class="product-modal__title">${escapeHTML(title)}</h2>
            ${renderProductVisualHTML(card, record, true)}
            <div class="modal-price-row">
                <p class="product-modal__price" id="modal-dynamic-price">${escapeHTML(priceText)}</p>
                <span class="savings-pill" id="modal-savings-pill" hidden></span>
            </div>
            <div class="modal-audio-bar">
                <button type="button" class="eco-choice" id="speak-product-btn">Écouter la fiche</button>
                <button type="button" class="eco-choice" id="stop-speech-btn">Stop audio</button>
            </div>
            <div id="ai-adaptation-slot">${getLevelAdaptationHTML(card, summary, modalLevel)}</div>
            ${variantBlockHTML}
            <div class="product-modal__section eco-secondary-block">
                <h3>Guide des tailles</h3>
                <div class="eco-choices" id="size-choices">${sizeHTML}</div>
                <p class="eco-size-tip" id="size-tip">Taille sélectionnée : <strong>${escapeHTML(sizeOptions[sizeOptions.length > 1 ? 1 : 0])}</strong></p>
            </div>
            <div class="product-modal__section eco-second-life eco-secondary-block">
                <div class="eco-second-life__row">
                    <div>
                        <strong>Seconde Vie &amp; Réparabilité</strong>
                        <p>Indice de réparabilité : <strong>8,3/10</strong> · Disponibilité pièces 10 ans</p>
                    </div>
                    <button type="button" class="eco-choice" id="second-life-btn">Seconde Vie (-25 %)</button>
                </div>
            </div>
            <div id="modal-details-slot">${getDetailsSectionHTML(modalLevel, perksHTML, techHTML)}</div>
            <div class="product-modal__section eco-secondary-block">
                <h3>Avis vérifiés par profil</h3>
                <div class="eco-choices" id="review-filter-choices">
                    <button type="button" class="eco-choice is-selected" data-filter="all">Tous</button>
                    <button type="button" class="eco-choice" data-filter="simple">Débutants</button>
                    <button type="button" class="eco-choice" data-filter="expert">Experts</button>
                </div>
                <div class="reviews-list" id="reviews-list">${renderReviewsListHTML(reviews, reviewFilter)}</div>
            </div>
            ${accessoriesHTML}
            ${jsonInspectorHTML}
            <div class="modal-cta-group">
                <button type="button" class="product-card__cta product-modal__buy" id="modal-buy-main">Ajouter au panier</button>
                ${duoCard ? `<button type="button" class="eco-choice duo-pack-btn" id="modal-buy-duo">Pack Duo (+ ${escapeHTML(duoTitle)} · -10 %)</button>` : ""}
            </div>
        `;

        const modalBox =
            modalContent.querySelector(".product-modal__box") ||
            modalContent.closest(".product-modal__box") ||
            modalContent;

        const applyModalPersonaStyle = () => {
            const isPro = modalLevel === "expert";
            modalBox.setAttribute("data-modal-mode", modalLevel);
            modalBox.classList.toggle("is-pro-sheet", isPro);
            modalBox.classList.toggle("is-noob-sheet", !isPro);
            modalContent.classList.toggle("is-pro-sheet", isPro);
            modalContent.classList.toggle("is-noob-sheet", !isPro);

            const modeTag = modalContent.querySelector("#modal-mode-tag");
            if (modeTag) {
                modeTag.textContent = isPro ? "EXPERT" : "DÉBUTANT";
                modeTag.classList.toggle("tag--pro", isPro);
                modeTag.classList.toggle("tag--noob", !isPro);
            }

            const detailsSlot = modalContent.querySelector("#modal-details-slot");
            if (detailsSlot) {
                detailsSlot.innerHTML = getDetailsSectionHTML(modalLevel, perksHTML, techHTML);
            }
        };

        applyModalPersonaStyle();

        const bindLevelButtons = () => {
            modalContent.querySelectorAll("#ai-level-choices .eco-choice").forEach((btn) => {
                btn.addEventListener("click", () => {
                    modalLevel = btn.dataset.aiLevel === "expert" ? "expert" : "simple";
                    const slot = modalContent.querySelector("#ai-adaptation-slot");
                    if (slot) {
                        slot.innerHTML = getLevelAdaptationHTML(card, summary, modalLevel);
                    }
                    applyModalPersonaStyle();
                    bindLevelButtons();
                });
            });
        };
        bindLevelButtons();

        modalContent.querySelector("#speak-product-btn")?.addEventListener("click", () => {
            const currentSummary = modalContent.querySelector("#ai-adapted-summary")?.textContent || summary;
            speakProduct(title, priceText, currentSummary);
        });

        modalContent.querySelector("#stop-speech-btn")?.addEventListener("click", stopSpeech);

        let secondLifeActive = false;
        let lotMult = 1;
        let lotDisc = 0;
        let currentTotal = basePrice;

        const priceEl = modalContent.querySelector("#modal-dynamic-price");
        const savingsPill = modalContent.querySelector("#modal-savings-pill");

        const updateModalPrice = () => {
            if (!priceEl || basePrice <= 0) return;
            const fullRefPrice = basePrice * lotMult;
            const secondLifeFactor = secondLifeActive ? 0.75 : 1;
            const total = fullRefPrice * (1 - lotDisc) * secondLifeFactor;
            currentTotal = total;
            priceEl.textContent = formatEuro(total);

            if (savingsPill) {
                const saved = fullRefPrice - total;
                if (saved > 0.01) {
                    savingsPill.hidden = false;
                    savingsPill.textContent = `Économie : -${formatEuro(saved)}`;
                } else {
                    savingsPill.hidden = true;
                }
            }
        };

        updateModalPrice();

        modalContent.querySelectorAll("#lot-choices .eco-choice").forEach((btn) => {
            btn.addEventListener("click", () => {
                modalContent.querySelectorAll("#lot-choices .eco-choice").forEach((b) => b.classList.remove("is-selected"));
                btn.classList.add("is-selected");
                lotMult = Number(btn.dataset.mult || 1);
                lotDisc = Number(btn.dataset.disc || 0);
                updateModalPrice();
            });
        });

        const sizeTip = modalContent.querySelector("#size-tip");
        modalContent.querySelectorAll("#size-choices .eco-choice").forEach((btn) => {
            btn.addEventListener("click", () => {
                modalContent.querySelectorAll("#size-choices .eco-choice").forEach((b) => b.classList.remove("is-selected"));
                btn.classList.add("is-selected");
                if (sizeTip) {
                    sizeTip.innerHTML = `Taille sélectionnée : <strong>${escapeHTML(btn.dataset.size)}</strong>`;
                }
            });
        });

        const slBtn = modalContent.querySelector("#second-life-btn");
        if (slBtn) {
            slBtn.addEventListener("click", () => {
                secondLifeActive = !secondLifeActive;
                slBtn.classList.toggle("is-selected", secondLifeActive);
                updateModalPrice();
            });
        }

        const reviewsContainer = modalContent.querySelector("#reviews-list");
        modalContent.querySelectorAll("#review-filter-choices .eco-choice").forEach((btn) => {
            btn.addEventListener("click", () => {
                modalContent.querySelectorAll("#review-filter-choices .eco-choice").forEach((b) => b.classList.remove("is-selected"));
                btn.classList.add("is-selected");
                reviewFilter = btn.dataset.filter || "all";
                if (reviewsContainer) {
                    reviewsContainer.innerHTML = renderReviewsListHTML(reviews, reviewFilter);
                }
            });
        });

        modalContent.querySelectorAll(".eco-accessory-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.dataset.accIndex);
                if (accTargets[idx]) {
                    openProductSheet(accTargets[idx]);
                }
            });
        });

        modalContent.querySelector("#modal-buy-main")?.addEventListener("click", (e) => {
            const btn = e.currentTarget;
            addToCart(currentTotal || basePrice, lotMult);
            btn.textContent = "Ajouté au panier ✓";
            btn.classList.add("is-active");
        });

        modalContent.querySelector("#modal-buy-duo")?.addEventListener("click", (e) => {
            const btn = e.currentTarget;
            const duoPackPrice = ((currentTotal || basePrice) + duoPriceNum) * 0.9;
            addToCart(duoPackPrice, lotMult + 1);
            btn.textContent = `Pack ajouté (${formatEuro(duoPackPrice)}) ✓`;
            btn.classList.add("is-selected");
        });

        if (typeof modal.showModal === "function") {
            modal.showModal();
        } else {
            modal.setAttribute("open", "");
        }
    }

    function closeProductSheet() {
        stopSpeech();
        if (!modal) return;
        if (typeof modal.close === "function") {
            modal.close();
        } else {
            modal.removeAttribute("open");
        }
    }

    // --- Événements globaux ---
    document.querySelectorAll("#category-filter-pills .filter-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
            document.querySelectorAll("#category-filter-pills .filter-pill").forEach((p) => p.classList.remove("is-active"));
            pill.classList.add("is-active");
            activeCategory = pill.dataset.cat || "all";
            runSearch(input ? input.value : "");
        });
    });

    if (modeBtn) {
        modeBtn.addEventListener("click", () => {
            manualOverride = true;
            viewMode = viewMode === "simple" ? "expert" : "simple";
            runSearch(input ? input.value : "");
        });
    }

    if (focusBtn) {
        focusBtn.addEventListener("click", () => {
            cleanReadingMode = !cleanReadingMode;
            syncModeUI();
        });
    }

    if (form && input) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            manualOverride = false;
            runSearch(input.value);
        });

        input.addEventListener("input", () => {
            manualOverride = false;
            runSearch(input.value);
        });

        input.addEventListener("search", () => {
            manualOverride = false;
            runSearch(input.value);
        });
    }

    if (modalClose) {
        modalClose.addEventListener("click", closeProductSheet);
    }

    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                closeProductSheet();
            }
        });

        modal.addEventListener("close", stopSpeech);
    }

    document.addEventListener("click", (e) => {
        const opener = e.target.closest("[data-open-product]");
        if (opener) {
            const target = getCards().find((c) => c.dataset.id === opener.dataset.openProduct);
            if (target) openProductSheet(target);
            return;
        }

        if (e.target.closest("#modal-buy-main") || e.target.closest("#modal-buy-duo")) {
            return;
        }

        const cardBuyBtn = e.target.closest(".product-card .product-card__cta");
        if (cardBuyBtn) {
            const card = cardBuyBtn.closest(".product-card");
            if (card) {
                const p = parsePriceNumber(card.querySelector(".product-card__price")?.textContent || "0");
                addToCart(p, 1);
                cardBuyBtn.textContent = "Ajouté au panier ✓";
                cardBuyBtn.classList.add("is-active");
            }
            return;
        }

        const card = e.target.closest(".product-card");
        if (card) {
            openProductSheet(card);
        }
    });

    document.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("product-card")) {
            e.preventDefault();
            openProductSheet(e.target);
        }
    });

    decorateCardsWithVisualsAndJSON();
    runSearch(input ? input.value : "");
    loadJSONCatalogs();
})();