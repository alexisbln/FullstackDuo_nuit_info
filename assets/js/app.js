"use strict";

/* ===== Stockage « privacy by design » =====
   - Avant tout choix, ou si l'utilisateur refuse : rien n'est écrit dans localStorage
     (sessionStorage seulement, effacé à la fermeture de l'onglet).
   - Si l'utilisateur accepte : préférences conservées dans localStorage.
   - Seul le choix lui-même est mémorisé dans localStorage (preuve du choix, exempté),
     avec sa date, pendant 6 mois au plus : ensuite le bandeau est réaffiché et les
     préférences conservées sous l'ancien consentement sont effacées. */
const RGPD_KEY = "nuit2026_rgpd_choice";
const CHOICE_TTL_MS = 183 * 24 * 60 * 60 * 1000; /* ≈ 6 mois */
const KEYS = {
    lang: "nuit2026_lang",
    theme: "nuit2026_theme",
    font: "nuit2026_large_font",
    viewedExhibits: "nuit2026_viewed_exhibits",
    bestQuizScore: "nuit2026_best_quiz_score",
    tokens: "nuit2026_tokens",
    cards: "nuit2026_cards",
    pity: "nuit2026_pity",
    egg: "nuit2026_egg777",
    croupier: "nuit2026_croupier",
    free: "nuit2026_free",
    sets: "nuit2026_sets",
    duel: "nuit2026_duel",
    wheel: "nuit2026_wheel",
    demo: "nuit2026_demo"
};

const memoryFallback = {};

function purgePrefs() {
    Object.values(KEYS).forEach((k) => {
        try { localStorage.removeItem(k); } catch (_) { /* ignoré */ }
    });
}

function readChoice() {
    try {
        const raw = localStorage.getItem(RGPD_KEY);
        if (!raw) return null;
        let choice = null;
        let when = 0;
        if (raw === "accepted" || raw === "refused") {
            choice = raw;          /* ancien format sans date : on le date d'aujourd'hui */
            saveChoice(raw);
            return choice;
        }
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.v === "accepted" || parsed.v === "refused")) {
            choice = parsed.v;
            when = Number(parsed.t) || 0;
        }
        if (choice && Date.now() - when < CHOICE_TTL_MS) return choice;
        /* choix expiré ou illisible : on l'efface, ainsi que les préférences qu'il autorisait */
        localStorage.removeItem(RGPD_KEY);
        purgePrefs();
        return null;
    } catch (_) { return null; }
}

function saveChoice(value) {
    try { localStorage.setItem(RGPD_KEY, JSON.stringify({ v: value, t: Date.now() })); } catch (_) { /* ignoré */ }
}

const store = {
    persist: readChoice() === "accepted",
    get(key) {
        try {
            return (this.persist ? localStorage : sessionStorage).getItem(key);
        } catch (_) {
            return memoryFallback[key] ?? null;
        }
    },
    set(key, value) {
        try {
            (this.persist ? localStorage : sessionStorage).setItem(key, String(value));
        } catch (_) {
            memoryFallback[key] = String(value);
        }
    }
};

function setConsent(accepted) {
    const snapshot = Object.values(KEYS).map((k) => [k, store.get(k)]);
    store.persist = accepted;
    saveChoice(accepted ? "accepted" : "refused");
    if (!accepted) purgePrefs();
    snapshot.forEach(([k, v]) => { if (v !== null) store.set(k, v); });
}

async function clearLocalData() {
    try { localStorage.clear(); } catch (_) { /* ignoré */ }
    try { sessionStorage.clear(); } catch (_) { /* ignoré */ }
    if ("caches" in window) {
        const names = await caches.keys();
        await Promise.all(names.map((n) => caches.delete(n)));
    }
}

const I18N = {
    fr: {
        site_title: "Musée des Réussites (1950–2046) — Nuit de l'Info 2026",
        skip_to_content: "Aller au contenu principal",
        coffee_loading: "Préparation du café et du musée...",
        offline_mode: "Mode hors-ligne actif : la visite continue en local dans le tunnel.",
        restore_net: "Rétablir le réseau",
        eyebrow: "Nuit de l'Info 2026 • Édition 20 ans",
        hero_title: "Le Musée des Réussites de l'Humanité (1950–2046)",
        toggle_shuttle: "🚆 Navette Eurotunnel",
        toggle_theme_dark: "Mode sombre",
        toggle_theme_light: "Mode clair",
        toggle_font: "Texte +",
        nav_decathlon: "Salle Sport (Decathlon)",
        shuttle_tag: "EXTENSION VOYAGE • NAVETTE SOUS LA MANCHE",
        tunnel_title: "Embarquement : traversée de 35 minutes",
        tunnel_status_ready: "À quai — Le Chrono-Rail Opalin est prêt. Démarrez la traversée pour tester la résilience hors-ligne.",
        tunnel_status_crossing: "Traversée en cours (35 min) — Le musée reste accessible même si le réseau faiblit.",
        start_crossing: "Démarrer la traversée",
        stop_crossing: "Retour à quai",
        evt_remous: "🌊 Remous sous la Manche",
        evt_tunnel_enter: "🌑 Passage dans le tunnel",
        evt_tunnel_exit: "☀️ Sortie du tunnel (mode clair)",
        evt_uk: "🇬🇧 Contrôle britannique (EN)",
        evt_fr: "🇫🇷 Retour côté français (FR)",
        evt_offline: "📡 Simuler coupure réseau",
        evt_family: "🎲 Pause en famille",
        family_title: "Pause en famille — Le Passeport du Chrono-Rail",
        family_desc: "Une bonne réponse = un tampon sur votre passeport. Prenez votre temps : un fait amusant vous attend après chaque question.",
        museum_heading: "Grande Frise Chronologique (1950 → 2046)",
        museum_subtitle: "Des origines de 1950 jusqu'aux réussites de 2046 — incluant la découverte de Théo & Alexis.",
        timeline_top: "▲ 1950 — Les fondations",
        timeline_bottom: "▼ 2046 — Horizon & Découverte Théo & Alexis",
        room_all: "🏛️ Toutes les salles",
        room_mobilite: "🚆 Mobilité & Tunnel",
        room_sport: "🚴 Sport & Santé",
        room_energie: "⚡ Énergie & Climat",
        room_numerique: "🛰️ Numérique & Espace",
        footer_text: "Projet Nuit de l'Info 2026 — Binôme BUT Info Calais (Théo & Alexis).",
        share_label: "Partager :",
        legal_link: "Mentions légales & RGPD",
        manage_rgpd: "Préférences locales",
        rgpd_title: "Respect de votre vie privée (Conforme by design)",
        rgpd_desc: "Aucun cookie publicitaire ni traceur tiers n'est utilisé. Vous pouvez accepter ou refuser les préférences locales en un clic.",
        rgpd_save: "Accepter & enregistrer",
        rgpd_refuse: "Refuser (mode minimal)"
    },
    en: {
        site_title: "Museum of Humanity's Achievements (1950–2046) — Nuit de l'Info 2026",
        skip_to_content: "Skip to main content",
        coffee_loading: "Brewing coffee and preparing the museum...",
        offline_mode: "Offline mode active: your visit continues locally inside the tunnel.",
        restore_net: "Restore network",
        eyebrow: "Nuit de l'Info 2026 • 20th Edition",
        hero_title: "Museum of Humanity's Achievements (1950–2046)",
        toggle_shuttle: "🚆 Eurotunnel Shuttle",
        toggle_theme_dark: "Dark mode",
        toggle_theme_light: "Light mode",
        toggle_font: "Text +",
        nav_decathlon: "Sports Hall (Decathlon)",
        shuttle_tag: "JOURNEY EXTENSION • CHANNEL SHUTTLE",
        tunnel_title: "Boarding: 35-minute crossing",
        tunnel_status_ready: "At platform — The Opal Chrono-Rail is ready. Start the crossing to test offline resilience.",
        tunnel_status_crossing: "Crossing in progress (35 min) — Museum stays usable even with weak signal.",
        start_crossing: "Start crossing",
        stop_crossing: "Back to platform",
        evt_remous: "🌊 Channel tremors",
        evt_tunnel_enter: "🌑 Entering the tunnel",
        evt_tunnel_exit: "☀️ Exit tunnel (light mode)",
        evt_uk: "🇬🇧 UK Border Control (EN)",
        evt_fr: "🇫🇷 Back to France (FR)",
        evt_offline: "📡 Toggle network drop",
        evt_family: "🎲 Family break",
        family_title: "Family break — The Chrono-Rail Passport",
        family_desc: "Every right answer earns a stamp in your passport. Take your time: a fun fact follows each question.",
        museum_heading: "Grand Vertical Timeline (1950 → 2046)",
        museum_subtitle: "From 1950 roots to 2046 breakthroughs — including Théo & Alexis's discovery.",
        timeline_top: "▲ 1950 — Early foundations",
        timeline_bottom: "▼ 2046 — Horizon & Théo & Alexis's discovery",
        room_all: "🏛️ All halls",
        room_mobilite: "🚆 Mobility & Tunnel",
        room_sport: "🚴 Sport & Health",
        room_energie: "⚡ Energy & Climate",
        room_numerique: "🛰️ Digital & Space",
        footer_text: "Nuit de l'Info 2026 Project — BUT Info Calais Duo (Théo & Alexis).",
        share_label: "Share:",
        legal_link: "Legal notice & GDPR",
        manage_rgpd: "Local preferences",
        rgpd_title: "Privacy by design (Conforme by design)",
        rgpd_desc: "No advertising cookies or third-party trackers are used. Accept or refuse local preferences in one click.",
        rgpd_save: "Accept & save",
        rgpd_refuse: "Refuse (minimal mode)"
    }
};

/* Frise chronologique complète du haut (1950) vers le bas (2046) */
const MUSEUM_EXHIBITS = [
    {
        id: "exp-1950",
        year: "1950",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/1950.png",
        title_fr: "Premiers calculateurs électroniques & théorie de l'information",
        title_en: "Early electronic computers & information theory",
        desc_fr: "Les pionniers posent les bases du calcul programmable et de la transmission fiable des données.",
        desc_en: "Pioneers lay the foundations of programmable computing and reliable data transmission.",
        detail_fr: "Racines (1950) : la naissance d'une culture technique qui mènera aux réseaux modernes.",
        detail_en: "Roots (1950): birth of a technical culture leading to modern networks."
    },
    {
        id: "exp-1957",
        year: "1957–1961",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/1957.png",
        title_fr: "Spoutnik et Gagarine : l'humanité entre dans l'espace",
        title_en: "Sputnik and Gagarin: humanity enters space",
        desc_fr: "Le premier satellite artificiel (1957) puis le premier vol habité (1961) ouvrent l'ère spatiale.",
        desc_en: "The first artificial satellite (1957) then the first crewed flight (1961) open the space age.",
        detail_fr: "Impact : les satellites servent aujourd'hui à la météo, à la navigation et aux communications.",
        detail_en: "Impact: satellites now serve weather forecasting, navigation and communications."
    },
    {
        id: "exp-1960",
        year: "1960",
        room: "sport",
        room_fr: "Sport & Santé",
        room_en: "Sport & Health",
        img: "assets/img/1960.png",
        title_fr: "Premiers Jeux paralympiques à Rome",
        title_en: "First Paralympic Games in Rome",
        desc_fr: "Des athlètes en fauteuil roulant venus de nombreux pays se mesurent à Rome : le sport adapté devient une compétition à part entière.",
        desc_en: "Wheelchair athletes from many countries compete in Rome: adapted sport becomes a competition in its own right.",
        detail_fr: "Impact : le sport pour toutes et tous inspire un matériel toujours plus accessible.",
        detail_en: "Impact: sport for everyone inspires ever more accessible gear."
    },
    {
        id: "exp-1969",
        year: "1969",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/1969.png",
        title_fr: "Premiers échanges entre ordinateurs et exploration spatiale",
        title_en: "First computer-to-computer links and space exploration",
        desc_fr: "La communication à distance et l'ingénierie de précision ouvrent de nouveaux horizons.",
        desc_en: "Long-distance communication and precision engineering open new horizons.",
        detail_fr: "Racines (1969) : l'interopérabilité et la fiabilité deviennent des enjeux majeurs.",
        detail_en: "Roots (1969): interoperability and reliability become major priorities."
    },
    {
        id: "exp-1980",
        year: "1980",
        room: "sport",
        room_fr: "Sport & Santé",
        room_en: "Sport & Health",
        img: "assets/img/1980.png",
        title_fr: "La variole est déclarée éradiquée",
        title_en: "Smallpox is declared eradicated",
        desc_fr: "Après une campagne mondiale de vaccination, l'OMS annonce en 1980 la fin de la variole.",
        desc_en: "After a worldwide vaccination campaign, the WHO announces the end of smallpox in 1980.",
        detail_fr: "Impact : la première maladie humaine éradiquée grâce à la vaccination, preuve de ce que la coopération peut accomplir.",
        detail_en: "Impact: the first human disease eradicated through vaccination, proof of what cooperation can achieve."
    },
    {
        id: "exp-1981",
        year: "1981",
        room: "mobilite",
        room_fr: "Mobilité & Tunnel",
        room_en: "Mobility & Tunnel",
        img: "assets/img/1981.png",
        title_fr: "Le premier TGV, Paris–Lyon",
        title_en: "The first TGV, Paris–Lyon",
        desc_fr: "Mis en service en septembre 1981, le TGV inaugure la grande vitesse ferroviaire française.",
        desc_en: "Launched in September 1981, the TGV opens French high-speed rail.",
        detail_fr: "Impact : un rail rapide et peu émetteur, que le tunnel sous la Manche prolongera vers Londres.",
        detail_en: "Impact: fast, low-emission rail that the Channel Tunnel will extend towards London."
    },
    {
        id: "exp-1987",
        year: "1987",
        room: "energie",
        room_fr: "Énergie & Climat",
        room_en: "Energy & Climate",
        img: "assets/img/1987.png",
        title_fr: "Le protocole de Montréal protège la couche d'ozone",
        title_en: "The Montreal Protocol protects the ozone layer",
        desc_fr: "Les États s'accordent pour supprimer progressivement les substances qui détruisent la couche d'ozone.",
        desc_en: "Countries agree to phase out the substances that deplete the ozone layer.",
        detail_fr: "Impact : un exemple de coopération mondiale réussie, la couche d'ozone se reconstitue peu à peu.",
        detail_en: "Impact: a successful example of global cooperation, the ozone layer is slowly recovering."
    },
    {
        id: "exp-1989",
        year: "1989–1994",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/1989.png",
        title_fr: "Naissance du World Wide Web et des standards ouverts",
        title_en: "Birth of the World Wide Web and open standards",
        desc_fr: "Les documents liés et les protocoles ouverts rendent l'information accessible à grande échelle.",
        desc_en: "Linked documents and open protocols make information accessible at scale.",
        detail_fr: "Racines (1990) : un espace d'échange fondé sur des standards publics.",
        detail_en: "Roots (1990): a sharing space built on public standards."
    },
    {
        id: "exp-1994",
        year: "1994",
        room: "mobilite",
        room_fr: "Mobilité & Tunnel",
        room_en: "Mobility & Tunnel",
        img: "assets/img/1994.png",
        title_fr: "Inauguration du tunnel sous la Manche",
        title_en: "Opening of the Channel Tunnel",
        desc_fr: "Inauguré le 6 mai 1994, le tunnel relie Coquelles à Folkestone ; le Shuttle le traverse en environ 35 minutes.",
        desc_en: "Opened on 6 May 1994, the tunnel links Coquelles to Folkestone; the Shuttle crosses it in about 35 minutes.",
        detail_fr: "Impact : c'est la liaison que vous empruntez dans la navette du musée.",
        detail_en: "Impact: this is the link you ride in the museum's shuttle."
    },
    {
        id: "exp-2006",
        year: "2006–2015",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/2006.png",
        title_fr: "L'essor du web collaboratif et des communs numériques",
        title_en: "Rise of collaborative web and digital commons",
        desc_fr: "La démocratisation du partage de code, de la documentation et des outils accessibles à tous.",
        desc_en: "Democratization of code sharing, documentation and tools accessible to all.",
        detail_fr: "Impact : la coopération collective accélère l'innovation logicielle.",
        detail_en: "Impact: collective cooperation accelerates software innovation."
    },
    {
        id: "exp-2012",
        year: "2012",
        room: "sport",
        room_fr: "Sport & Santé",
        room_en: "Sport & Health",
        img: "assets/img/2012.png",
        title_fr: "CRISPR-Cas9 : les « ciseaux génétiques »",
        title_en: "CRISPR-Cas9: the “genetic scissors”",
        desc_fr: "En 2012, Emmanuelle Charpentier et Jennifer Doudna décrivent un outil précis d'édition du génome, récompensé par le prix Nobel de chimie 2020.",
        desc_en: "In 2012, Emmanuelle Charpentier and Jennifer Doudna describe a precise genome-editing tool, awarded the 2020 Nobel Prize in Chemistry.",
        detail_fr: "Impact : de nouvelles pistes de recherche médicale, accompagnées de vrais débats éthiques.",
        detail_en: "Impact: new avenues for medical research, along with real ethical debates."
    },
    {
        id: "exp-2014",
        year: "2014–2024",
        room: "mobilite",
        room_fr: "Mobilité & Tunnel",
        room_en: "Mobility & Tunnel",
        img: "assets/img/2014.png",
        title_fr: "Navettes ferroviaires & fluidité transfrontalière sous la Manche",
        title_en: "Rail shuttles & cross-border flow under the Channel",
        desc_fr: "Ouvert en 1994, le tunnel relie la France et le Royaume-Uni en 35 minutes ; 2014–2024 voit la capacité voyageurs et fret se moderniser.",
        desc_en: "Open since 1994, the tunnel links France and the UK in 35 minutes; 2014–2024 sees passenger and freight capacity modernised.",
        detail_fr: "Impact : une liaison bas carbone rapide entre deux rives.",
        detail_en: "Impact: a fast low-carbon link between two shores."
    },
    {
        id: "exp-2015",
        year: "2015",
        room: "energie",
        room_fr: "Énergie & Climat",
        room_en: "Energy & Climate",
        img: "assets/img/2015.png",
        title_fr: "L'Accord de Paris sur le climat",
        title_en: "The Paris Climate Agreement",
        desc_fr: "Adopté en décembre 2015 lors de la COP21, il vise à limiter le réchauffement nettement sous 2 °C, en poursuivant 1,5 °C.",
        desc_en: "Adopted in December 2015 at COP21, it aims to hold warming well below 2 °C while pursuing 1.5 °C.",
        detail_fr: "Impact : un cadre commun où chaque pays présente et renforce ses engagements.",
        detail_en: "Impact: a shared framework where each country presents and strengthens its commitments."
    },
    {
        id: "exp-2022",
        year: "2020–2026",
        room: "sport",
        room_fr: "Sport & Santé",
        room_en: "Sport & Health",
        img: "assets/img/2020b.png",
        title_fr: "Équipements sportifs adaptatifs & éco-conçus",
        title_en: "Adaptive & eco-designed sports gear",
        desc_fr: "Du matériel pensé pour chaque pratique, rendant le sport plus durable et plus accessible.",
        desc_en: "Gear designed for every activity, making sport more sustainable and accessible.",
        detail_fr: "Impact : chaque pratiquant trouve l'équipement adapté à son terrain et son niveau.",
        detail_en: "Impact: every athlete gets gear suited to their terrain and level."
    },
    {
        id: "exp-2028",
        year: "2026–2032",
        room: "energie",
        room_fr: "Énergie & Climat",
        room_en: "Energy & Climate",
        img: "assets/img/2026d.png",
        title_fr: "Réseaux électriques intelligents & numérique frugal hors-ligne",
        title_en: "Smart grids & frugal offline computing",
        desc_fr: "L'équilibrage énergétique local et des interfaces légères qui fonctionnent sans réseau continu.",
        desc_en: "Local energy balancing and lightweight interfaces that work without continuous network.",
        detail_fr: "Impact : résilience accrue en zone blanche, en voyage ou en situation dégradée.",
        detail_en: "Impact: stronger resilience in dead zones, while traveling or under degraded links."
    },
    {
        id: "exp-2034",
        year: "2032–2038",
        room: "sport",
        room_fr: "Sport & Santé",
        room_en: "Sport & Health",
        img: "assets/img/2032.png",
        title_fr: "Prévention active, villes apaisées et mobilité douce",
        title_en: "Active prevention, calm cities and soft mobility",
        desc_fr: "Les parcours quotidiens favorisent la marche, le vélo et la santé durable.",
        desc_en: "Everyday routes encourage walking, cycling and lasting health.",
        detail_fr: "Impact : des espaces urbains plus sains et plus accessibles à tous les âges.",
        detail_en: "Impact: healthier urban spaces accessible to all ages."
    },
    {
        id: "exp-2040",
        year: "2038–2043",
        room: "energie",
        room_fr: "Énergie & Climat",
        room_en: "Energy & Climate",
        img: "assets/img/2038.png",
        title_fr: "Restauration des littoraux et corridors zéro émission",
        title_en: "Coastal restoration and zero-emission corridors",
        desc_fr: "Protection des côtes de la Manche et logistique circulaire à faible empreinte.",
        desc_en: "Protection of Channel coastlines and circular low-footprint logistics.",
        detail_fr: "Impact : préservation des écosystèmes littoraux et des infrastructures durables.",
        detail_en: "Impact: preservation of coastal ecosystems and durable infrastructure."
    },
    {
        id: "exp-2044",
        year: "2042–2045",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/2042.png",
        title_fr: "Observation climatique partagée & recherche ouverte",
        title_en: "Shared climate observation & open research",
        desc_fr: "Des données scientifiques ouvertes et sobres pour suivre l'évolution de la planète.",
        desc_en: "Open, low-footprint scientific data to track planetary changes.",
        detail_fr: "Impact : une science plus transparente et accessible.",
        detail_en: "Impact: more transparent and accessible science."
    },
    {
        id: "exp-2046-duo",
        year: "2046",
        room: "mobilite",
        room_fr: "Mobilité & Tunnel",
        room_en: "Mobility & Tunnel",
        isDuoDiscovery: true,
        img: "assets/img/2046a.png",
        title_fr: "Le Chrono-Rail Opalin — Découverte de Théo & Alexis",
        title_en: "The Opal Chrono-Rail — Théo & Alexis's Discovery",
        desc_fr: "Notre liaison hybride imaginée pour 2046 : récupération d'énergie cinétique entre Calais et Douvres et mode 100 % autonome hors réseau.",
        desc_en: "Our 2046 hybrid link concept: kinetic energy recovery between Calais and Dover with 100% autonomous offline operation.",
        detail_fr: "Découverte Théo & Alexis (BUT Info Calais) : une architecture sobre, accessible et résiliente conçue pour tenir même quand tout le reste coupe. C'est ce prototype que vous empruntez dans la Navette Eurotunnel du musée : lancez la traversée et vivez ses 35 minutes sous la Manche, réseau coupé compris.",
        detail_en: "Théo & Alexis's discovery (BUT Info Calais): a frugal, accessible and resilient architecture built to keep running when networks drop. This is the prototype you ride in the museum's Eurotunnel Shuttle: start the crossing and live its 35 minutes under the Channel, network loss included."
    },
    {
        id: "exp-2046-horizon",
        year: "2046",
        room: "energie",
        room_fr: "Énergie & Climat",
        room_en: "Energy & Climate",
        img: "assets/img/2046b.png",
        title_fr: "Bilan 2046 : un numérique durable au service des territoires",
        title_en: "2046 Milestone: sustainable digital tech serving communities",
        desc_fr: "Quarante ans après 2006, la sobriété numérique, l'accessibilité et la résilience sont au cœur des projets.",
        desc_en: "Forty years after 2006, digital frugality, accessibility and resilience sit at the heart of projects.",
        detail_fr: "Synthèse 2046 : la technologie utile est celle qui reste accessible, sobre et fiable.",
        detail_en: "2046 takeaway: useful technology stays accessible, frugal and reliable."
    },
    {
        id: "exp-2016-ondes",
        year: "2016–2019",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/2016a.png",
        title_fr: "Ondes gravitationnelles et première image d'un trou noir",
        title_en: "Gravitational waves and the first image of a black hole",
        desc_fr: "En février 2016, la collaboration LIGO annonce la première détection directe d'ondes gravitationnelles ; en avril 2019, l'Event Horizon Telescope publie la première image d'un trou noir (M87*).",
        desc_en: "In February 2016 the LIGO collaboration announces the first direct detection of gravitational waves; in April 2019 the Event Horizon Telescope publishes the first image of a black hole (M87*).",
        detail_fr: "Impact : deux façons toutes neuves d'observer l'Univers, fruit de milliers de chercheurs et de données partagées dans le monde entier.",
        detail_en: "Impact: two brand-new ways of observing the Universe, built by thousands of researchers and data shared worldwide."
    },
    {
        id: "exp-2016-gothard",
        year: "2016",
        room: "mobilite",
        room_fr: "Mobilité & Tunnel",
        room_en: "Mobility & Tunnel",
        img: "assets/img/2016b.png",
        title_fr: "Tunnel de base du Saint-Gothard : le plus long tunnel ferroviaire du monde",
        title_en: "Gotthard Base Tunnel: the world's longest railway tunnel",
        desc_fr: "Inauguré le 1er juin 2016, il traverse les Alpes suisses sur 57 km : un grand frère alpin du tunnel sous la Manche (environ 50 km).",
        desc_en: "Opened on 1 June 2016, it crosses the Swiss Alps over 57 km: an alpine big brother of the Channel Tunnel (about 50 km).",
        detail_fr: "Impact : un tunnel presque plat, pensé pour faire passer le fret de la route vers le rail.",
        detail_en: "Impact: a nearly flat tunnel designed to move freight from road to rail."
    },
    {
        id: "exp-2020-arnm",
        year: "2020–2021",
        room: "sport",
        room_fr: "Sport & Santé",
        room_en: "Sport & Health",
        img: "assets/img/2020.png",
        title_fr: "Les vaccins à ARN messager en moins d'un an",
        title_en: "mRNA vaccines in under a year",
        desc_fr: "Fin 2020, les premiers vaccins à ARN messager contre le Covid-19 sont autorisés ; Katalin Karikó et Drew Weissman reçoivent le prix Nobel de médecine 2023 pour les travaux qui l'ont rendu possible.",
        desc_en: "In late 2020 the first mRNA vaccines against Covid-19 are authorised; Katalin Karikó and Drew Weissman receive the 2023 Nobel Prize in Medicine for the work that made it possible.",
        detail_fr: "Impact : une plateforme qu'on peut adapter vite à de nouveaux virus, avec des essais cliniques et un contrôle strict.",
        detail_en: "Impact: a platform that can be adapted quickly to new viruses, with clinical trials and strict oversight."
    },
    {
        id: "exp-2021-webb",
        year: "2021–2022",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/2021.png",
        title_fr: "Le télescope spatial James Webb",
        title_en: "The James Webb Space Telescope",
        desc_fr: "Lancé le 25 décembre 2021, il publie ses premières images en juillet 2022 et observe l'Univers en infrarouge depuis environ 1,5 million de km de la Terre.",
        desc_en: "Launched on 25 December 2021, it releases its first images in July 2022 and observes the Universe in infrared from about 1.5 million km from Earth.",
        detail_fr: "Impact : des galaxies parmi les plus lointaines jamais observées et l'atmosphère de planètes d'autres étoiles.",
        detail_en: "Impact: some of the most distant galaxies ever observed and the atmospheres of planets around other stars."
    },
    {
        id: "exp-2022-chatgpt",
        year: "Nov. 2022",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/2022a.png",
        title_fr: "ChatGPT : l'IA générative entre dans le quotidien",
        title_en: "ChatGPT: generative AI enters everyday life",
        desc_fr: "Le 30 novembre 2022, ChatGPT est mis en ligne : en quelques mois, des dizaines de millions de personnes dialoguent avec une IA.",
        desc_en: "On 30 November 2022, ChatGPT goes online: within months, tens of millions of people are chatting with an AI.",
        detail_fr: "Impact : de nouveaux usages et de vrais débats (fiabilité, droits d'auteur, énergie, école). Le « croupier » du Casino du Temps, lui, tourne sans aucun modèle distant.",
        detail_en: "Impact: new uses and real debates (reliability, copyright, energy, schools). The Time Casino's “croupier”, by contrast, runs with no remote model at all."
    },
    {
        id: "exp-2022-nif",
        year: "Déc. 2022",
        room: "energie",
        room_fr: "Énergie & Climat",
        room_en: "Energy & Climate",
        img: "assets/img/2022b.png",
        title_fr: "Fusion nucléaire : un « gain d'énergie » obtenu au NIF",
        title_en: "Nuclear fusion: an “energy gain” achieved at NIF",
        desc_fr: "Le 5 décembre 2022, le National Ignition Facility (États-Unis) obtient par lasers plus d'énergie en sortie de la cible qu'il n'en a envoyé sur elle.",
        desc_en: "On 5 December 2022, the National Ignition Facility (USA) gets more energy out of its target than the lasers delivered to it.",
        detail_fr: "Nuance : on ne compte pas l'énergie consommée pour alimenter les lasers, donc une centrale à fusion reste très loin.",
        detail_en: "Caveat: the energy used to power the lasers is not counted, so a fusion power plant is still a long way off."
    },
    {
        id: "exp-2023-casgevy",
        year: "2023",
        room: "sport",
        room_fr: "Sport & Santé",
        room_en: "Sport & Health",
        img: "assets/img/2023.png",
        title_fr: "Premier traitement fondé sur CRISPR autorisé",
        title_en: "First CRISPR-based treatment approved",
        desc_fr: "En novembre 2023, le Royaume-Uni autorise Casgevy contre la drépanocytose et la bêta-thalassémie ; les États-Unis suivent le mois suivant.",
        desc_en: "In November 2023 the UK approves Casgevy for sickle cell disease and beta-thalassemia; the US follows the next month.",
        detail_fr: "Impact : onze ans après la fiche de 2012, les « ciseaux génétiques » arrivent chez des patients.",
        detail_en: "Impact: eleven years after the 2012 card, the “genetic scissors” reach patients."
    },
    {
        id: "exp-2024-paris",
        year: "2024",
        room: "sport",
        room_fr: "Sport & Santé",
        room_en: "Sport & Health",
        img: "assets/img/2024.png",
        title_fr: "Jeux olympiques et paralympiques de Paris",
        title_en: "Paris Olympic and Paralympic Games",
        desc_fr: "Paris accueille les Jeux olympiques (26 juillet–11 août) puis paralympiques (28 août–8 septembre) 2024, avec une cérémonie d'ouverture sur la Seine.",
        desc_en: "Paris hosts the Olympic (26 July–11 August) then Paralympic (28 August–8 September) Games in 2024, with an opening ceremony on the Seine.",
        detail_fr: "Écho de 1960 : les Jeux paralympiques, nés à Rome, sont devenus un rendez-vous mondial.",
        detail_en: "Echo of 1960: the Paralympic Games, born in Rome, have become a global event."
    },
    {
        id: "exp-2025-ees",
        year: "2025–2026",
        room: "mobilite",
        room_fr: "Mobilité & Tunnel",
        room_en: "Mobility & Tunnel",
        img: "assets/img/2025.png",
        title_fr: "Le système d'entrée/sortie européen (EES) aux frontières",
        title_en: "The European Entry/Exit System (EES) at borders",
        desc_fr: "Il remplace le tampon sur le passeport par un enregistrement numérique des voyageurs non européens : lancé le 12 octobre 2025, pleinement opérationnel depuis le 10 avril 2026.",
        desc_en: "It replaces the passport stamp with a digital record of non-EU travellers: launched on 12 October 2025, fully operational since 10 April 2026.",
        detail_fr: "Nuance : des transporteurs ont signalé des retards dès le premier jour de pleine exploitation. Un écho au contrôle de la traversée du musée.",
        detail_en: "Caveat: carriers reported delays on the very first day of full operation. An echo of the museum crossing's border check."
    },
    {
        id: "exp-2026-artemis2",
        year: "Avril 2026",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/2026a.png",
        title_fr: "Artemis II : de nouveau autour de la Lune",
        title_en: "Artemis II: back around the Moon",
        desc_fr: "Lancée le 1er avril 2026, la mission emmène quatre astronautes (Wiseman, Glover, Koch, Hansen) autour de la Lune ; la capsule amerrit le 10 avril au large de San Diego.",
        desc_en: "Launched on 1 April 2026, the mission takes four astronauts (Wiseman, Glover, Koch, Hansen) around the Moon; the capsule splashes down on 10 April off San Diego.",
        detail_fr: "Impact : le premier voyage habité autour de la Lune depuis plus de 50 ans, une étape avant les atterrissages.",
        detail_en: "Impact: the first crewed trip around the Moon in over 50 years, a step before landings."
    },
    {
        id: "exp-2026-roadster",
        year: "Oct. 2026 → 2028",
        room: "mobilite",
        room_fr: "Mobilité & Tunnel",
        room_en: "Mobility & Tunnel",
        img: "assets/img/2026b.png",
        title_fr: "Le Roadster de Tesla : démo réelle, production promise",
        title_en: "Tesla's Roadster: real demo, promised production",
        desc_fr: "Le 15 octobre 2026, Tesla présente un nouveau Roadster à propulseurs de type fusée lors d'une démonstration en direct (sauts, retournements) et annonce une production en 2028.",
        desc_en: "On 15 October 2026, Tesla shows a new Roadster with rocket-style thrusters in a live demo (jumps, flips) and announces production for 2028.",
        detail_fr: "À retenir : annoncé en 2017 pour une production en 2020, il a déjà glissé plusieurs fois. Son constructeur reconnaît qu'il pourrait ne pas être légal partout : la date de 2028 reste un objectif.",
        detail_en: "Worth knowing: announced in 2017 for production in 2020, it has already slipped several times. Its maker admits it may not be legal everywhere: 2028 remains a target."
    },
    {
        id: "exp-2026-gpe",
        year: "Déc. 2026 → 2027",
        room: "mobilite",
        room_fr: "Mobilité & Tunnel",
        room_en: "Mobility & Tunnel",
        img: "assets/img/2026c.png",
        title_fr: "Grand Paris Express : première ligne en vue",
        title_en: "Grand Paris Express: first line in sight",
        desc_fr: "La ligne 18 (Massy-Palaiseau – Christ de Saclay) doit être la première ligne du réseau à accueillir des voyageurs ; la ligne 15 Sud est repoussée à l'automne 2027.",
        desc_en: "Line 18 (Massy-Palaiseau – Christ de Saclay) is meant to be the first line of the network to carry passengers; Line 15 South is pushed back to autumn 2027.",
        detail_fr: "À retenir : visée fin novembre, puis en décembre 2026 ; le 23 novembre, la Région Île-de-France a averti que ce calendrier ne serait pas tenu. Vérifiez la date avant de la citer.",
        detail_en: "Worth knowing: first aimed for late November, then December 2026; on 23 November the Île-de-France Region warned that this schedule would not be met. Check the date before quoting it."
    },
    {
        id: "exp-2028-artemis4",
        year: "2028",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/2028.png",
        title_fr: "Artemis IV : le retour sur le sol lunaire ?",
        title_en: "Artemis IV: back on the lunar surface?",
        desc_fr: "La NASA vise un premier atterrissage habité en 2028 avec Artemis IV, après un test en orbite terrestre (Artemis III) en 2027 avec des atterrisseurs de SpaceX et Blue Origin.",
        desc_en: "NASA aims for a first crewed landing in 2028 with Artemis IV, after an Earth-orbit test (Artemis III) in 2027 with landers from SpaceX and Blue Origin.",
        detail_fr: "À retenir : ce premier atterrissage était visé plus tôt et a déjà été repoussé. C'est un objectif, pas une certitude.",
        detail_en: "Worth knowing: this first landing was aimed earlier and has already slipped. It is a target, not a certainty."
    },
    {
        id: "exp-2029-apophis",
        year: "13 avr. 2029",
        room: "numerique",
        room_fr: "Numérique & Espace",
        room_en: "Digital & Space",
        img: "assets/img/2029.png",
        title_fr: "Apophis frôle la Terre",
        title_en: "Apophis skims past Earth",
        desc_fr: "L'astéroïde Apophis (environ 350 m) passera à environ 32 000 km de la surface de la Terre, plus près que les satellites géostationnaires, sans risque d'impact connu pour ce passage.",
        desc_en: "Asteroid Apophis (about 350 m) will pass roughly 32,000 km from Earth's surface, closer than geostationary satellites, with no known impact risk for this pass.",
        detail_fr: "À retenir : une date calculée par les astronomes, rare occasion d'étudier un astéroïde de cette taille de très près.",
        detail_en: "Worth knowing: a date computed by astronomers, a rare chance to study an asteroid of this size up close."
    },
    {
        id: "exp-2030-alpes",
        year: "2030",
        room: "sport",
        room_fr: "Sport & Santé",
        room_en: "Sport & Health",
        img: "assets/img/2030a.png",
        title_fr: "Jeux d'hiver dans les Alpes françaises",
        title_en: "Winter Games in the French Alps",
        desc_fr: "Les Alpes françaises accueilleront les Jeux olympiques et paralympiques d'hiver de 2030, attribués par le CIO en 2024.",
        desc_en: "The French Alps will host the 2030 Winter Olympic and Paralympic Games, awarded by the IOC in 2024.",
        detail_fr: "À retenir : un événement déjà attribué mais pas encore organisé ; budget et sites peuvent encore évoluer.",
        detail_en: "Worth knowing: awarded but not yet held; budget and venues can still change."
    },
    {
        id: "exp-2030-enr",
        year: "2030",
        room: "energie",
        room_fr: "Énergie & Climat",
        room_en: "Energy & Climate",
        img: "assets/img/2030b.png",
        title_fr: "Objectif européen : 42,5 % d'énergies renouvelables",
        title_en: "European target: 42.5% renewable energy",
        desc_fr: "La directive européenne RED III (2023) fixe un objectif d'au moins 42,5 % d'énergie renouvelable en 2030, avec une ambition de 45 %.",
        desc_en: "The EU's RED III directive (2023) sets a target of at least 42.5% renewable energy by 2030, with an ambition of 45%.",
        detail_fr: "À retenir : un objectif légal, dont l'atteinte dépendra des États membres.",
        detail_en: "Worth knowing: a legal target, whose achievement depends on the member states."
    },
    {
        id: "exp-2034-iter",
        year: "2034–2039",
        room: "energie",
        room_fr: "Énergie & Climat",
        room_en: "Energy & Climate",
        img: "assets/img/2034.png",
        title_fr: "ITER : la fusion à Cadarache",
        title_en: "ITER: fusion at Cadarache",
        desc_fr: "Le réacteur expérimental ITER (Bouches-du-Rhône) vise ses premières opérations de recherche en 2034, puis des réactions deutérium-tritium vers 2039, selon le calendrier révisé de 2024.",
        desc_en: "The ITER experimental reactor (southern France) aims for its first research operations in 2034, then deuterium-tritium reactions around 2039, under the 2024 revised schedule.",
        detail_fr: "À retenir : à l'origine, le premier plasma était attendu en 2016. Les grands projets scientifiques glissent souvent.",
        detail_en: "Worth knowing: originally, first plasma was expected in 2016. Big science projects often slip."
    }
];

/* ===== Fiabilité de chaque fiche (réel / prévu / imaginé), source et position dans le temps ===== */
const TODAY_T = 2026.93; /* repère « Vous êtes ici » : décembre 2026 */
const STATUSES = ["real", "planned", "imagined"];
const EXHIBIT_META = {
    "exp-1950": { status: "real", t: 1950, src: "Turing (1950) · Shannon (1948)" },
    "exp-1957": { status: "real", t: 1957, src: "NASA · ESA" },
    "exp-1960": { status: "real", t: 1960, src: "Comité international paralympique" },
    "exp-1969": { status: "real", t: 1969, src: "ARPANET · NASA" },
    "exp-1980": { status: "real", t: 1980, src: "OMS" },
    "exp-1981": { status: "real", t: 1981, src: "SNCF" },
    "exp-1987": { status: "real", t: 1987, src: "PNUE (ONU)" },
    "exp-1989": { status: "real", t: 1989.5, src: "CERN" },
    "exp-1994": { status: "real", t: 1994.35, src: "Getlink Eurotunnel" },
    "exp-2006": { status: "real", t: 2006, src: "Wikimedia · Open source" },
    "exp-2012": { status: "real", t: 2012.5, src: "Jinek et al., Science (2012) · Nobel 2020" },
    "exp-2014": { status: "real", t: 2014.5, src: "Getlink Eurotunnel" },
    "exp-2015": { status: "real", t: 2015.95, src: "CCNUCC (ONU)" },
    "exp-2016-ondes": { status: "real", t: 2016.1, src: "LIGO · Event Horizon Telescope" },
    "exp-2016-gothard": { status: "real", t: 2016.4, src: "AlpTransit Gotthard" },
    "exp-2020-arnm": { status: "real", t: 2020.95, src: "EMA · Comité Nobel 2023" },
    "exp-2021-webb": { status: "real", t: 2021.98, src: "NASA · ESA · CSA" },
    "exp-2022-chatgpt": { status: "real", t: 2022.91, src: "OpenAI" },
    "exp-2022-nif": { status: "real", t: 2022.93, src: "Lawrence Livermore (NIF)" },
    "exp-2023-casgevy": { status: "real", t: 2023.87, src: "MHRA · FDA" },
    "exp-2024-paris": { status: "real", t: 2024.57, src: "CIO · IPC" },
    "exp-2022": { status: "real", t: 2025, src: "Tendance générale, pas de source unique" },
    "exp-2025-ees": { status: "real", t: 2025.78, src: "Commission européenne" },
    "exp-2026-artemis2": { status: "real", t: 2026.27, src: "NASA" },
    "exp-2026-roadster": { status: "planned", t: 2026.79, src: "Reuters · Electrek" },
    "exp-2026-gpe": { status: "planned", t: 2026.96, src: "Société des grands projets · CNews" },
    "exp-2028": { status: "imagined", t: 2027.5 },
    "exp-2028-artemis4": { status: "planned", t: 2028, src: "NASA" },
    "exp-2029-apophis": { status: "planned", t: 2029.28, src: "NASA / JPL" },
    "exp-2030-alpes": { status: "planned", t: 2030.1, src: "CIO" },
    "exp-2030-enr": { status: "planned", t: 2030.5, src: "Directive (UE) 2023/2413" },
    "exp-2034": { status: "imagined", t: 2033 },
    "exp-2034-iter": { status: "planned", t: 2034, src: "ITER Organization" },
    "exp-2040": { status: "imagined", t: 2038 },
    "exp-2044": { status: "imagined", t: 2042 },
    "exp-2046-duo": { status: "imagined", t: 2046 },
    "exp-2046-horizon": { status: "imagined", t: 2046.1 }
};
MUSEUM_EXHIBITS.forEach((e) => {
    const m = EXHIBIT_META[e.id] || {};
    e.status = m.status || "imagined";
    e.t = typeof m.t === "number" ? m.t : (parseInt(e.year, 10) || 0);
    e.src = m.src || "";
});
MUSEUM_EXHIBITS.sort((a, b) => a.t - b.t); /* la frise reste chronologique, même si on ajoute des fiches dans le désordre */

Object.assign(I18N.fr, {
    status_all: "🏷️ Tous les statuts",
    status_real: "✔ Réel",
    status_planned: "🗓 Prévu",
    status_imagined: "💭 Imaginé",
    status_real_long: "Réel : un fait daté et sourcé.",
    status_planned_long: "Prévu : annoncé par des acteurs réels, pas encore arrivé (les dates peuvent glisser).",
    status_imagined_long: "Imaginé : la fiction de notre musée, sans source.",
    status_legend: "Réel = fait daté et sourcé · Prévu = promesse ou objectif annoncé par des acteurs réels, pas encore arrivé · Imaginé = la fiction de notre musée.",
    aria_status: "Filtrer par fiabilité : réel, prévu ou imaginé",
    today_title: "📍 Vous êtes ici : décembre 2026",
    today_desc: "Au-dessus, ce qui s'est déjà produit. En dessous, les souvenirs du futur rapportés de 2046.",
    today_jump: "📍 Aller à aujourd'hui",
    source_label: "Source"
});
Object.assign(I18N.en, {
    status_all: "🏷️ All statuses",
    status_real: "✔ Real",
    status_planned: "🗓 Planned",
    status_imagined: "💭 Imagined",
    status_real_long: "Real: a dated, sourced fact.",
    status_planned_long: "Planned: announced by real actors, not happened yet (dates can slip).",
    status_imagined_long: "Imagined: our museum's fiction, no source.",
    status_legend: "Real = dated, sourced fact · Planned = promise or target announced by real actors, not happened yet · Imagined = our museum's fiction.",
    aria_status: "Filter by reliability: real, planned or imagined",
    today_title: "📍 You are here: December 2026",
    today_desc: "Above, what has already happened. Below, the memories of the future brought back from 2046.",
    today_jump: "📍 Jump to today",
    source_label: "Source"
});

/* ===== Textes supplémentaires / remplacés ===== */
Object.assign(I18N.fr, {
    offline_mode: "Mode hors-ligne : la frise, le quiz et vos préférences restent disponibles ; statistiques et partage reprendront au retour du réseau.",
    rgpd_title: "Vos préférences, vos choix (conforme by design)",
    rgpd_desc: "Aucun cookie, aucune publicité, aucun traceur tiers. Souhaitez-vous mémoriser vos préférences (langue, thème, taille du texte, progression, score) sur cet appareil ? Si vous refusez, rien n'est conservé après la fermeture de l'onglet, hormis votre choix lui-même, mémorisé 6 mois pour ne pas vous le redemander.",
    rgpd_save: "Accepter",
    rgpd_refuse: "Refuser",
    stats_link: "Statistiques d'audience",
    litha_demo_link: "Démo du loader Litha",
    aria_loading: "Chargement en cours",
    aria_options: "Options d'affichage et navigation",
    aria_events: "Événements de la traversée",
    aria_rooms: "Salles du musée",
    aria_share: "Partager le projet",
    aria_relic: "Aller à l'étape 2046 de Théo et Alexis",
    crossing_progress: "Traversée : minute {n} / 35",
    board_chrono: "🚆 Embarquer dans le Chrono-Rail",
    see_chrono: "→ Voir la fiche du Chrono-Rail Opalin (2046)",
    crossing_next: "Prochain événement : {e}, dans environ {m} min",
    nx_remous: "remous sous la Manche", nx_tunnel_in: "entrée dans le tunnel (mode sombre)", nx_family_open: "pause en famille (quiz)",
    nx_offline: "coupure du réseau", nx_uk: "contrôle britannique (EN)", nx_online: "retour du réseau",
    nx_tunnel_out: "sortie du tunnel", nx_fr: "retour côté français (FR)", nx_arrival: "arrivée",
    audience_label: "Visites du site",
    offline_suffix: " (hors-ligne)",
    discoveries_label: "Découvertes",
    rooms_count: "{n} fiche(s) affichée(s)",
    inspect_open: "Découvrir la fiche",
    inspect_seen: "Revoir la fiche (vue)",
    inspect_hide: "Masquer la fiche",
    duo_badge: "✦ Découverte Théo & Alexis",
    quiz_question: "Question",
    quiz_score: "Score",
    quiz_record: "Record",
    quiz_best: "Meilleur score",
    quiz_done: "Quiz terminé !",
    quiz_result: "Votre score : {s} / {t}. Belle pause en famille dans le tunnel !",
    quiz_replay: "Rejouer",
    quiz_right: "Bien joué !",
    quiz_wrong: "Presque ! La bonne réponse : {a}",
    quiz_stamps: "Tampons : {n} sur {t}",
    quiz_next: "Question suivante →",
    quiz_last: "Voir mon résultat →",
    quiz_fact: "Le saviez-vous ?",
    quiz_rank_0: "🧳 Voyageur curieux",
    quiz_rank_1: "🎫 Contrôleur confirmé",
    quiz_rank_2: "🚆 Chef de navette",
    quiz_rank_3: "🌟 Pilote du Chrono-Rail",
    game_quiz: "🎫 Quiz",
    game_memory: "🃏 Memory FR/EN",
    game_hunt: "🔎 Chasse au trésor",
    aria_games: "Choix du mini-jeu",
    passport_n: "Tampons du passeport : {n} sur 3",
    gs_quiz: "Quiz",
    gs_memory: "Memory",
    gs_hunt: "Chasse",
    passport_label: "Passeport",
    passport_full: "🌟 Passeport complet : vous êtes Pilote du Chrono-Rail honoraire !",
    lang_fr: "français",
    lang_en: "anglais",
    mem_intro: "Retrouvez les paires : un mot français et son équivalent anglais.",
    mem_moves: "Coups : {n}",
    mem_pairs: "Paires : {n} / {t}",
    mem_match: "Paire trouvée : {a} = {b}",
    mem_nomatch: "Pas la même paire : on retourne les cartes.",
    mem_win: "Bravo ! Toutes les paires en {n} coups. Tampon gagné !",
    mem_card_down: "Carte {n}, face cachée",
    mem_card_up: "Carte {n} : {w} ({l})",
    mem_replay: "Rejouer",
    hunt_intro: "Des indices vous mènent à 3 fiches de la frise. Lisez l'indice, trouvez la fiche, puis appuyez sur « 🔎 C'est cette fiche ! ». Astuce : choisissez « Toutes les salles ».",
    hunt_start: "Commencer la chasse",
    hunt_clue: "Indice {n} sur {t}",
    hunt_hint_btn: "Un coup de pouce",
    hunt_hint: "Coup de pouce : cherchez une fiche datée de {y}.",
    hunt_go: "Cherchez la bonne fiche dans la frise, puis appuyez sur son bouton « 🔎 C'est cette fiche ! ».",
    hunt_guess: "🔎 C'est cette fiche !",
    hunt_ok: "Trouvé ! {title}",
    hunt_ko: "Ce n'est pas celle-ci : relisez l'indice.",
    hunt_win: "Chasse terminée : vous avez trouvé les 3 fiches. Tampon gagné !",
    hunt_replay: "Recommencer",
    games_open: "🎲 Jeux en famille",
    cleared: "Données locales effacées.",
    legal_title: "Mentions légales & Confidentialité — Nuit de l'Info 2026",
    evt_msg_depart: "🚆 Embarquement terminé : départ pour la traversée de 35 minutes.",
    evt_msg_remous: "🌊 Remous sous la Manche : l'écran tremble un peu, pas de panique !",
    evt_msg_tunnel_in: "🌑 Vous entrez dans le tunnel : mode sombre activé.",
    evt_msg_tunnel_out: "☀️ Sortie du tunnel : retour au thème d'origine.",
    evt_msg_uk: "🇬🇧 Contrôle britannique : l'interface passe en anglais.",
    evt_msg_fr: "🇫🇷 Retour côté français : l'interface repasse en français.",
    evt_msg_offline: "📡 Réseau coupé : le musée et le quiz continuent de fonctionner hors-ligne.",
    evt_msg_online: "📶 Réseau rétabli : tout est de nouveau disponible.",
    evt_msg_family_open: "🎲 Pause en famille : un quiz 100 % hors-ligne est ouvert sur la page.",
    evt_msg_family_close: "Pause terminée : retour à la visite du musée.",
    evt_msg_arrival: "🏁 Arrivée à destination en Chrono-Rail : traversée terminée. Merci de votre visite !"
});

Object.assign(I18N.en, {
    offline_mode: "Offline mode: the timeline, the quiz and your preferences stay available; statistics and sharing resume when the network returns.",
    rgpd_title: "Your preferences, your choice (privacy by design)",
    rgpd_desc: "No cookies, no ads, no third-party trackers. Would you like to remember your preferences (language, theme, text size, progress, score) on this device? If you refuse, nothing is kept after you close the tab, apart from your choice itself, remembered for 6 months so we do not ask again.",
    rgpd_save: "Accept",
    rgpd_refuse: "Refuse",
    stats_link: "Audience statistics",
    litha_demo_link: "Litha loader demo",
    aria_loading: "Loading",
    aria_options: "Display options and navigation",
    aria_events: "Crossing events",
    aria_rooms: "Museum halls",
    aria_share: "Share the project",
    aria_relic: "Jump to Théo and Alexis's 2046 step",
    crossing_progress: "Crossing: minute {n} / 35",
    board_chrono: "🚆 Board the Chrono-Rail",
    see_chrono: "→ See the Opal Chrono-Rail exhibit (2046)",
    crossing_next: "Next event: {e}, in about {m} min",
    nx_remous: "Channel tremors", nx_tunnel_in: "entering the tunnel (dark mode)", nx_family_open: "family break (quiz)",
    nx_offline: "network loss", nx_uk: "UK border control (EN)", nx_online: "network back",
    nx_tunnel_out: "leaving the tunnel", nx_fr: "back on the French side (FR)", nx_arrival: "arrival",
    audience_label: "Site visits",
    offline_suffix: " (offline)",
    discoveries_label: "Discoveries",
    rooms_count: "{n} exhibit(s) shown",
    inspect_open: "Inspect exhibit",
    inspect_seen: "Review exhibit (seen)",
    inspect_hide: "Hide exhibit",
    duo_badge: "✦ Théo & Alexis Discovery",
    quiz_question: "Question",
    quiz_score: "Score",
    quiz_record: "Best",
    quiz_best: "Best score",
    quiz_done: "Quiz completed!",
    quiz_result: "Your score: {s} / {t}. Great family break inside the tunnel!",
    quiz_replay: "Play again",
    quiz_right: "Well done!",
    quiz_wrong: "Not quite! The right answer: {a}",
    quiz_stamps: "Stamps: {n} of {t}",
    quiz_next: "Next question →",
    quiz_last: "See my result →",
    quiz_fact: "Did you know?",
    quiz_rank_0: "🧳 Curious traveller",
    quiz_rank_1: "🎫 Seasoned ticket inspector",
    quiz_rank_2: "🚆 Shuttle chief",
    quiz_rank_3: "🌟 Chrono-Rail pilot",
    game_quiz: "🎫 Quiz",
    game_memory: "🃏 FR/EN Memory",
    game_hunt: "🔎 Treasure hunt",
    aria_games: "Choose a mini-game",
    passport_n: "Passport stamps: {n} of 3",
    gs_quiz: "Quiz",
    gs_memory: "Memory",
    gs_hunt: "Hunt",
    passport_label: "Passport",
    passport_full: "🌟 Passport complete: you are an honorary Chrono-Rail pilot!",
    lang_fr: "French",
    lang_en: "English",
    mem_intro: "Find the pairs: a French word and its English equivalent.",
    mem_moves: "Moves: {n}",
    mem_pairs: "Pairs: {n} / {t}",
    mem_match: "Pair found: {a} = {b}",
    mem_nomatch: "Not a pair: turning the cards back.",
    mem_win: "Well done! All pairs in {n} moves. Stamp earned!",
    mem_card_down: "Card {n}, face down",
    mem_card_up: "Card {n}: {w} ({l})",
    mem_replay: "Play again",
    hunt_intro: "Clues lead you to 3 exhibits in the timeline. Read the clue, find the exhibit, then press “🔎 This is the one!”. Tip: choose “All rooms”.",
    hunt_start: "Start the hunt",
    hunt_clue: "Clue {n} of {t}",
    hunt_hint_btn: "A little help",
    hunt_hint: "A little help: look for an exhibit dated {y}.",
    hunt_go: "Find the right exhibit in the timeline, then press its “🔎 This is the one!” button.",
    hunt_guess: "🔎 This is the one!",
    hunt_ok: "Found! {title}",
    hunt_ko: "Not this one: read the clue again.",
    hunt_win: "Hunt complete: you found all 3 exhibits. Stamp earned!",
    hunt_replay: "Start over",
    games_open: "🎲 Family games",
    cleared: "Local data erased.",
    legal_title: "Legal notice & Privacy — Nuit de l'Info 2026",
    evt_msg_depart: "🚆 Boarding complete: departing for the 35-minute crossing.",
    evt_msg_remous: "🌊 Channel tremors: the screen shakes a little, no panic!",
    evt_msg_tunnel_in: "🌑 Entering the tunnel: dark mode on.",
    evt_msg_tunnel_out: "☀️ Out of the tunnel: back to your original theme.",
    evt_msg_uk: "🇬🇧 UK border control: the interface switches to English.",
    evt_msg_fr: "🇫🇷 Back in France: the interface switches back to French.",
    evt_msg_offline: "📡 Network lost: the museum and the quiz keep working offline.",
    evt_msg_online: "📶 Network restored: everything is available again.",
    evt_msg_family_open: "🎲 Family break: a 100% offline quiz is open on the page.",
    evt_msg_family_close: "Break over: back to the museum visit.",
    evt_msg_arrival: "🏁 You have arrived by Chrono-Rail: crossing complete. Thanks for visiting!"
});


/* ===== Casino du Temps (TCG) : textes ===== */
Object.assign(I18N.fr, {
    game_casino: "🎰 Casino du Temps",
    tokens_label: "Jetons",
    tok_gain: "+{n} jeton(s). Total : {t}.",
    cas_intro: "Chaque événement de la frise est une carte à collectionner. Gagnez des jetons fictifs (fiches lues, quiz, jeux), choisissez un booster, ouvrez-le et complétez votre album. Aucun argent réel.",
    cas_tokens: "Jetons",
    cas_album: "Album",
    cas_croupier: "🎩 Croupier-Conservateur",
    cas_advice: "Mon flair me dit de miser sur la salle « {r} ». À vous de me croire… ou pas.",
    cas_bet_group: "Votre mise : 2 jetons de plus, rendus avec le gain indiqué sur le bouton si le paquet contient une carte de la salle. Plus la salle est improbable, plus le gain est gros.",
    cas_bet_none: "Sans mise",
    cas_bet_on: "Miser sur {r} (+{g})",
    cas_open: "Ouvrir un paquet ({c} jetons)",
    cas_no_tokens: "Pas assez de jetons : lisez des fiches de la frise, jouez au quiz, au memory ou à la chasse au trésor.",
    cas_reco: "Conseil honnête du croupier : votre salle la plus incomplète est « {r} ». Lisez la fiche « {title} » pour gagner un jeton.",
    cas_reco_go: "Aller à cette fiche",
    cas_pity: "Garantie : paquet rare ou mieux dans {n} paquet(s) au plus.",
    cas_pity_now: "Garantie : le prochain paquet contient une carte rare ou mieux.",
    cas_pack_title: "Votre paquet : retournez les cartes",
    cas_card_down: "Carte {n}, face cachée. Retourner.",
    cas_card_up: "Carte {n} : {title}, {year}, {rar}, {state}.",
    cas_reveal_all: "Tout révéler",
    cas_new: "nouvelle",
    cas_dupe: "doublon (+1 jeton)",
    cas_sum: "Paquet terminé : {n} nouvelle(s) carte(s), {d} doublon(s). Gain : {g} jeton(s).",
    cas_jackpot: "JACKPOT ! Une carte légendaire : +5 jetons.",
    cas_bet_won: "Mise gagnée : +{g} jetons de gain.",
    cas_bet_lost: "Mise perdue : aucune carte de la salle « {r} ».",
    cas_bluff_yes: "Le croupier bluffait : sa vraie intuition était « {w} ».",
    cas_bluff_no: "Le croupier disait vrai.",
    cas_again: "Ouvrir un autre paquet",
    cas_album_title: "Votre album",
    cas_album_card: "{title}, {year}, {rar}, obtenue ×{n}. Aller à la fiche.",
    cas_album_empty: "Carte {year}, {rar}, pas encore obtenue.",
    cas_sound_on: "🔊 Son activé",
    cas_sound_off: "🔇 Son désactivé",
    cas_complete: "🏆 Album complet : vous êtes Conservateur du Temps !",
    rar_common: "Commune",
    rar_rare: "Rare",
    rar_legendary: "Légendaire",
    rar_epic: "Épique",
    cas_bet_closed: "{r} : cote trop basse, pari refusé",
    cas_how_6: "Le gain d'une mise suit la probabilité réelle de la salle, avec une marge pour la maison : il refuse les paris trop sûrs.",
    cas_how_7: "Dans le duel, son indice « avant / après » est truqué avec la même probabilité de bluff, qui dépend de votre crédulité.",
    cas_why_title: "Le croupier explique ce tirage",
    cas_why_prob: "{p} % de chance d'être dans ce paquet —",
    cas_why_pity: "La pitié a joué : une carte {r} (ou mieux) a été garantie.",
    cas_why_foilpity: "La pitié dorée a joué : une carte a été dorée d'office.",
    cas_market: "Marché du croupier : cliquez une carte manquante pour l'acheter (commune 8 · rare 14 · épique 22 · légendaire 36 jetons).",
    cas_buy_label: "Acheter pour {p} jetons.",
    cas_buy_confirm: "Acheter « {title} » ({rar}) pour {p} jetons ?",
    cas_buy_yes: "Confirmer",
    cas_buy_no: "Annuler",
    cas_buy_done: "Carte « {title} » achetée : −{p} jetons.",
    cas_buy_short: "Pas assez de jetons pour cette carte ({p} jetons).",
    cas_rooms: "Salles :",
    cas_set_hint: "Salle complète = +{n} jetons (une fois).",
    cas_set_done: "Salle « {r} » complète : +{n} jetons !",
    duel_title: "Duel du croupier : avant ou après ?",
    duel_intro: "Le croupier tire deux événements de la frise : lequel est arrivé le premier ? Bonne réponse +1 jeton, mauvaise −1. Il vous glisse un indice… qu'il peut truquer.",
    duel_left: "Duels du jour : {n} / {m}.",
    duel_q: "« {b} » est-il arrivé avant ou après « {a} » ({y}) ?",
    duel_hint: "Indice du croupier : « {h} ».",
    duel_w_before: "avant",
    duel_w_after: "après",
    duel_before: "Avant {y}",
    duel_after: "Après {y}",
    duel_right: "Bravo ! « {b} » date de {yb} : +1 jeton.",
    duel_wrong: "Raté : « {b} » date de {yb} : −1 jeton.",
    duel_bluff_yes: "Le croupier bluffait.",
    duel_bluff_no: "Son indice était honnête.",
    duel_next: "Duel suivant",
    duel_limit: "Limite du jour atteinte : revenez demain, ou lisez les fiches de la frise !",
    cas_foil: "dorée",
    cas_foil_new: "Carte dorée inédite : +2 jetons.",
    bst_group: "Choisissez un booster",
    bst_mix: "Booster Chrono",
    bst_free: "Booster gratuit",
    bst_cost: "{c} jetons",
    bst_free_stock: "{n} / {m} en stock",
    bst_desc_mix: "Toutes les salles, tirage équilibré.",
    bst_desc_room: "Les cartes de la salle « {r} » sont 3 fois plus probables.",
    bst_desc_free: "Se recharge tout seul : toutes les salles.",
    cas_per_pack: "{n} cartes par paquet.",
    cas_odds_title: "Chances par paquet (au moins une carte)",
    cas_odds_note: "Calculées en direct d'après votre album, hors garanties. Chaque carte a {p} % d'être dorée.",
    cas_pity_rare: "paquets avant une rare sûre",
    cas_pity_epic: "paquets avant une épique sûre",
    cas_pity_leg: "paquets avant une légendaire sûre",
    cas_pity_foil: "paquets avant une dorée sûre",
    cas_open_free: "Ouvrir (gratuit)",
    cas_free_wait: "Aucun booster gratuit en stock : le prochain arrive dans {s}.",
    cas_free_next: "Prochain booster gratuit dans",
    cas_free_full: "Stock de boosters gratuits plein.",
    cas_tear: "Ouverture du booster…",
    cas_why: "Pourquoi ce paquet ? {m} carte(s) manquante(s) favorisée(s), salle « {r} » renforcée.",
    cas_how_title: "Comment fonctionne le croupier ?",
    cas_how_1: "Il pèse chaque carte : rareté × (manquante 1,6 ou déjà possédée 0,35) × (salle la plus faible 1,5) × (salle du booster 3).",
    cas_how_2: "Il garantit des paliers : rare après 3 paquets sans, épique après 8, légendaire après 15, dorée après 10.",
    cas_how_3: "Il bluffe sur son conseil de mise : 35 % au départ, 15 % quand l'album est presque complet.",
    cas_how_4: "Il apprend de vous : plus vous suivez ses conseils de mise, plus il bluffe ; si vous l'ignorez, il devient plus honnête.",
    cas_how_5: "Tout tourne dans votre navigateur : aucune API, aucun modèle distant, aucune donnée envoyée.",
    cas_profile: "Ce que le croupier pense de vous : crédulité {c} % ({f} conseil(s) suivi(s) sur {b} mises). Probabilité de bluff actuelle : {p} %.",
    card_owned: "obtenue",
    card_missing: "à gagner",
    egg_777: "🎰 7-7-7 ! Le croupier vous offre 7 jetons.",
    egg_again: "🎰 7-7-7 ! Le croupier a déjà vidé ses poches pour vous."
});

Object.assign(I18N.en, {
    game_casino: "🎰 Time Casino",
    tokens_label: "Tokens",
    tok_gain: "+{n} token(s). Total: {t}.",
    cas_intro: "Every timeline event is a collectible card. Earn play tokens (exhibits read, quiz, games), open 3-card packs and complete your album. No real money.",
    cas_tokens: "Tokens",
    cas_album: "Album",
    cas_croupier: "🎩 Curator-Croupier",
    cas_advice: "My hunch says to bet on the “{r}” hall. Believe me… or not.",
    cas_bet_group: "Your bet: 2 more tokens, returned with the gain shown on the button if the pack holds a card from the hall. The less likely the hall, the bigger the gain.",
    cas_bet_none: "No bet",
    cas_bet_on: "Bet on {r} (+{g})",
    cas_open: "Open a pack ({c} tokens)",
    cas_no_tokens: "Not enough tokens: read timeline exhibits, play the quiz, the memory or the treasure hunt.",
    cas_reco: "The croupier's honest tip: your most incomplete hall is “{r}”. Read the “{title}” exhibit to earn a token.",
    cas_reco_go: "Go to this exhibit",
    cas_pity: "Guarantee: a rare-or-better pack within {n} pack(s) at most.",
    cas_pity_now: "Guarantee: the next pack holds a rare card or better.",
    cas_pack_title: "Your pack: flip the cards",
    cas_card_down: "Card {n}, face down. Flip.",
    cas_card_up: "Card {n}: {title}, {year}, {rar}, {state}.",
    cas_reveal_all: "Reveal all",
    cas_new: "new",
    cas_dupe: "duplicate (+1 token)",
    cas_sum: "Pack done: {n} new card(s), {d} duplicate(s). Gain: {g} token(s).",
    cas_jackpot: "JACKPOT! A legendary card: +5 tokens.",
    cas_bet_won: "Bet won: +{g} tokens of winnings.",
    cas_bet_lost: "Bet lost: no card from the “{r}” hall.",
    cas_bluff_yes: "The croupier was bluffing: his real hunch was “{w}”.",
    cas_bluff_no: "The croupier told the truth.",
    cas_again: "Open another pack",
    cas_album_title: "Your album",
    cas_album_card: "{title}, {year}, {rar}, owned ×{n}. Go to exhibit.",
    cas_album_empty: "Card {year}, {rar}, not obtained yet.",
    cas_sound_on: "🔊 Sound on",
    cas_sound_off: "🔇 Sound off",
    cas_complete: "🏆 Album complete: you are a Curator of Time!",
    rar_common: "Common",
    rar_rare: "Rare",
    rar_legendary: "Legendary",
    rar_epic: "Epic",
    cas_bet_closed: "{r}: odds too low, bet refused",
    cas_how_6: "A bet's payout follows the hall's real probability, with a house margin: he refuses bets that are too safe.",
    cas_how_7: "In the duel, his “before / after” hint is rigged with the same bluff probability, which depends on your gullibility.",
    cas_why_title: "The croupier explains this draw",
    cas_why_prob: "{p}% chance of being in this pack —",
    cas_why_pity: "Pity kicked in: a {r} card (or better) was guaranteed.",
    cas_why_foilpity: "Foil pity kicked in: a card was made foil.",
    cas_market: "Croupier's market: click a missing card to buy it (common 8 · rare 14 · epic 22 · legendary 36 tokens).",
    cas_buy_label: "Buy for {p} tokens.",
    cas_buy_confirm: "Buy “{title}” ({rar}) for {p} tokens?",
    cas_buy_yes: "Confirm",
    cas_buy_no: "Cancel",
    cas_buy_done: "Card “{title}” bought: −{p} tokens.",
    cas_buy_short: "Not enough tokens for this card ({p} tokens).",
    cas_rooms: "Halls:",
    cas_set_hint: "Complete hall = +{n} tokens (once).",
    cas_set_done: "Hall “{r}” complete: +{n} tokens!",
    duel_title: "Croupier's duel: before or after?",
    duel_intro: "The croupier draws two timeline events: which came first? Right answer +1 token, wrong −1. He slips you a hint… that he may rig.",
    duel_left: "Duels today: {n} / {m}.",
    duel_q: "Did “{b}” happen before or after “{a}” ({y})?",
    duel_hint: "Croupier's hint: “{h}”.",
    duel_w_before: "before",
    duel_w_after: "after",
    duel_before: "Before {y}",
    duel_after: "After {y}",
    duel_right: "Well done! “{b}” dates from {yb}: +1 token.",
    duel_wrong: "Missed: “{b}” dates from {yb}: −1 token.",
    duel_bluff_yes: "The croupier was bluffing.",
    duel_bluff_no: "His hint was honest.",
    duel_next: "Next duel",
    duel_limit: "Daily limit reached: come back tomorrow, or read the timeline exhibits!",
    cas_foil: "foil",
    cas_foil_new: "New foil card: +2 tokens.",
    bst_group: "Choose a booster",
    bst_mix: "Chrono Booster",
    bst_free: "Free booster",
    bst_cost: "{c} tokens",
    bst_free_stock: "{n} / {m} in stock",
    bst_desc_mix: "All halls, balanced draw.",
    bst_desc_room: "Cards from the “{r}” hall are 3 times more likely.",
    bst_desc_free: "Recharges by itself: all halls.",
    cas_per_pack: "{n} cards per pack.",
    cas_odds_title: "Odds per pack (at least one card)",
    cas_odds_note: "Computed live from your album, guarantees not included. Each card has a {p}% chance of being foil.",
    cas_pity_rare: "packs until a sure rare",
    cas_pity_epic: "packs until a sure epic",
    cas_pity_leg: "packs until a sure legendary",
    cas_pity_foil: "packs until a sure foil",
    cas_open_free: "Open (free)",
    cas_free_wait: "No free booster in stock: the next one arrives in {s}.",
    cas_free_next: "Next free booster in",
    cas_free_full: "Free booster stock is full.",
    cas_tear: "Opening the booster…",
    cas_why: "Why this pack? {m} missing card(s) favoured, “{r}” hall boosted.",
    cas_how_title: "How does the croupier work?",
    cas_how_1: "He weighs each card: rarity × (missing 1.6 or already owned 0.35) × (weakest hall 1.5) × (booster hall 3).",
    cas_how_2: "He guarantees tiers: rare after 3 packs without, epic after 8, legendary after 15, foil after 10.",
    cas_how_3: "He bluffs on his bet tip: 35% at the start, 15% when the album is nearly full.",
    cas_how_4: "He learns from you: the more you follow his bet tips, the more he bluffs; if you ignore him, he gets more honest.",
    cas_how_5: "Everything runs in your browser: no API, no remote model, no data sent.",
    cas_profile: "What the croupier thinks of you: gullibility {c}% ({f} tip(s) followed out of {b} bets). Current bluff probability: {p}%.",
    card_owned: "owned",
    card_missing: "to win",
    egg_777: "🎰 7-7-7! The croupier gives you 7 tokens.",
    egg_again: "🎰 7-7-7! The croupier has already emptied his pockets for you."
});


Object.assign(I18N.fr, {
    deca_tag: "🚴 Bonus",
    deca_room: "Salle Sport",
    deca_badge: "🏅 Défi Decathlon",
    deca_card_title: "La Salle Sport : le défi Decathlon",
    deca_card_desc: "Le sport pour toutes et tous : découvrez notre réponse au défi Decathlon de la Nuit de l'Info.",
    deca_enter: "🚴 Entrer dans la Salle Sport",
    casino_tag: "🎰 Bonus",
    casino_room: "Casino du Temps",
    casino_badge: "🃏 Cartes à collectionner",
    casino_card_title: "Le Casino du Temps : collectionnez les événements",
    casino_card_desc: "Chaque événement de la frise devient une carte. Ouvrez des paquets avec le croupier et complétez votre album (jetons fictifs, aucun argent réel).",
    casino_enter: "🎰 Entrer au Casino du Temps",
    casino_panel_tag: "EXTENSION CASINO • CARTES À COLLECTIONNER",
    casino_panel_title: "Casino du Temps",
    casino_close: "Quitter le casino"
});

Object.assign(I18N.en, {
    deca_tag: "🚴 Bonus",
    deca_room: "Sports Hall",
    deca_badge: "🏅 Decathlon challenge",
    deca_card_title: "The Sports Hall: the Decathlon challenge",
    deca_card_desc: "Sport for everyone: discover our answer to the Nuit de l'Info Decathlon challenge.",
    deca_enter: "🚴 Enter the Sports Hall",
    casino_tag: "🎰 Bonus",
    casino_room: "Time Casino",
    casino_badge: "🃏 Collectible cards",
    casino_card_title: "The Time Casino: collect the events",
    casino_card_desc: "Every timeline event becomes a card. Open packs with the croupier and complete your album (play tokens, no real money).",
    casino_enter: "🎰 Enter the Time Casino",
    casino_panel_tag: "CASINO EXTENSION • COLLECTIBLE CARDS",
    casino_panel_title: "Time Casino",
    casino_close: "Leave the casino"
});

/* Casino : roue du jour, démarrage rapide, état des cartes sur la frise */
Object.assign(I18N.fr, {
    cas_advice_none: "Aucune mise ne vaut le coup avec ce paquet : je ne vous conseille rien.",
    cas_how_8: "La Roue du Temps : un tour par jour, segments proportionnels à leurs chances exactes. Il règle la roue selon vos jetons : plus vous êtes à sec, plus elle est généreuse.",
    wheel_title: "🎡 La Roue du Temps",
    wheel_intro: "Un tour offert par jour. Le croupier règle la roue selon vos jetons : plus vous êtes à sec, plus elle est généreuse.",
    wheel_gen: "Vos jetons : {t}. Niveau de générosité du croupier : {g} %.",
    wheel_aria: "Roue du Temps : la taille de chaque segment est proportionnelle à ses chances de sortir.",
    wheel_spin: "🎡 Tourner la roue",
    wheel_spinning: "La roue tourne…",
    wheel_done: "Tour du jour : {r}. Revenez demain !",
    wheel_seg_t: "+{n} jeton(s)",
    wheel_seg_free: "Booster gratuit",
    wheel_won_t: "🎡 La roue s'arrête sur « {r} » : vous gagnez {n} jeton(s).",
    wheel_won_free: "🎡 La roue s'arrête sur « Booster gratuit » : un booster de plus vous attend.",
    wheel_won_free_full: "🎡 Booster gratuit gagné, mais votre stock est plein : le croupier vous rend 4 jetons.",
    demo_btn: "⚡ Démarrage rapide (démo) : +{n} jetons",
    demo_done: "⚡ Démarrage rapide : +{n} jetons pour tout essayer. Bon jeu !",
    card_state_none: "🃏 Carte : pas encore obtenue",
    card_state_own: "🃏 Carte obtenue (×{n})",
    card_state_foil: "✨ Carte dorée obtenue (×{n})"
});

Object.assign(I18N.en, {
    cas_advice_none: "No bet is worth it with this pack: I have no tip for you.",
    cas_how_8: "The Time Wheel: one spin a day, segments sized by their exact odds. He sets the wheel from your tokens: the lower you are, the more generous it gets.",
    wheel_title: "🎡 The Time Wheel",
    wheel_intro: "One free spin a day. The croupier sets the wheel from your tokens: the lower you are, the more generous it gets.",
    wheel_gen: "Your tokens: {t}. Croupier generosity level: {g}%.",
    wheel_aria: "Time Wheel: each segment's size is proportional to its chance of coming up.",
    wheel_spin: "🎡 Spin the wheel",
    wheel_spinning: "The wheel is spinning…",
    wheel_done: "Today's spin: {r}. Come back tomorrow!",
    wheel_seg_t: "+{n} token(s)",
    wheel_seg_free: "Free booster",
    wheel_won_t: "🎡 The wheel stops on “{r}”: you win {n} token(s).",
    wheel_won_free: "🎡 The wheel stops on “Free booster”: one more booster is waiting for you.",
    wheel_won_free_full: "🎡 Free booster won, but your stock is full: the croupier gives you 4 tokens back.",
    demo_btn: "⚡ Quick start (demo): +{n} tokens",
    demo_done: "⚡ Quick start: +{n} tokens to try everything. Have fun!",
    card_state_none: "🃏 Card: not collected yet",
    card_state_own: "🃏 Card collected (×{n})",
    card_state_foil: "✨ Foil card collected (×{n})"
});

/* Quiz familial : la bonne réponse (index) varie, les options sont mélangées à l'affichage */
const QUIZ_QUESTIONS = [
    {
        q_fr: "Combien de temps dure environ la traversée sous la Manche à bord du Shuttle ?",
        q_en: "About how long does the Channel crossing take aboard the Shuttle?",
        options_fr: ["10 minutes", "35 minutes", "2 heures"],
        options_en: ["10 minutes", "35 minutes", "2 hours"],
        answer: 1,
        fact_fr: "Le Shuttle relie Calais (Coquelles) à Folkestone en une trentaine de minutes, voitures à bord.",
        fact_en: "The Shuttle links Calais (Coquelles) to Folkestone in about half an hour, cars on board."
    },
    {
        q_fr: "En quelle année commence notre grande frise chronologique ?",
        q_en: "In what year does our grand timeline begin?",
        options_fr: ["2006", "2046", "1950"],
        options_en: ["2006", "2046", "1950"],
        answer: 2,
        fact_fr: "De 1950 à 2046, la frise couvre 96 ans de réussites.",
        fact_en: "From 1950 to 2046, the timeline spans 96 years of achievements."
    },
    {
        q_fr: "Quel est l'atout principal d'une application résiliente dans le tunnel ?",
        q_en: "What is the main advantage of a resilient app inside the tunnel?",
        options_fr: ["Afficher plus de pubs", "Rester utilisable même sans réseau", "Exiger une connexion 10 Gbps"],
        options_en: ["Show more ads", "Stay usable even without network", "Require a 10 Gbps link"],
        answer: 1,
        fact_fr: "Une copie du site est gardée dans votre navigateur : c'est ce qui permet d'ouvrir ce musée sans réseau.",
        fact_en: "A copy of the site is kept in your browser: that is what lets this museum open without a network."
    },
    {
        q_fr: "Comment s'appelle la découverte de Théo & Alexis exposée en 2046 ?",
        q_en: "What is the name of Théo & Alexis's discovery shown in 2046?",
        options_fr: ["Le Chrono-Rail Opalin", "Le Tunnel Cosmique", "La Navette Quantique"],
        options_en: ["The Opal Chrono-Rail", "The Cosmic Tunnel", "The Quantum Shuttle"],
        answer: 0,
        fact_fr: "C'est le prototype imaginé par Théo & Alexis pour 2046, celui que vous empruntez en ce moment !",
        fact_en: "It is the prototype imagined by Théo & Alexis for 2046, the one you are riding right now!"
    },
    {
        q_fr: "Défi bilingue : que signifie « Contrôle des passeports » en anglais ?",
        q_en: "Bilingual challenge: what does « Contrôle des passeports » mean?",
        options_fr: ["Luggage check", "Train ticket", "Passport control"],
        options_en: ["Luggage check", "Train ticket", "Passport control"],
        answer: 2,
        fact_fr: "« Passport control » : c'est le contrôle où l'on montre son passeport avant d'entrer au Royaume-Uni.",
        fact_en: "“Passport control” is where you show your passport before entering the United Kingdom."
    },
    {
        q_fr: "Dans quelle salle du musée trouve-t-on le tunnel sous la Manche ?",
        q_en: "In which museum hall can you find the Channel tunnel?",
        options_fr: ["Sport & Santé", "Mobilité & Tunnel", "Énergie & Climat"],
        options_en: ["Sport & Health", "Mobility & Tunnel", "Energy & Climate"],
        answer: 1,
        fact_fr: "La salle Mobilité & Tunnel abrite aussi la fiche du Chrono-Rail Opalin.",
        fact_en: "The Mobility & Tunnel hall also holds the Opal Chrono-Rail exhibit."
    },
    {
        q_fr: "Quelle est la longueur approximative du tunnel sous la Manche ?",
        q_en: "Roughly how long is the Channel Tunnel?",
        options_fr: ["5 km", "50 km", "500 km"],
        options_en: ["5 km", "50 km", "500 km"],
        answer: 1,
        fact_fr: "Le tunnel mesure environ 50 km, dont près de 38 km sous la mer.",
        fact_en: "The tunnel is about 50 km long, nearly 38 km of it under the sea."
    },
    {
        q_fr: "En quelle année le tunnel sous la Manche a-t-il été inauguré ?",
        q_en: "In what year was the Channel Tunnel officially opened?",
        options_fr: ["1974", "1994", "2004"],
        options_en: ["1974", "1994", "2004"],
        answer: 1,
        fact_fr: "Il a été inauguré le 6 mai 1994 par la reine Élisabeth II et François Mitterrand.",
        fact_en: "It was opened on 6 May 1994 by Queen Elizabeth II and François Mitterrand."
    },
    {
        q_fr: "Que se passe-t-il à l'écran quand la navette entre dans le tunnel ?",
        q_en: "What happens on screen when the shuttle enters the tunnel?",
        options_fr: ["Le mode sombre s'active", "L'écran s'éteint", "Le site se ferme"],
        options_en: ["Dark mode switches on", "The screen turns off", "The site closes"],
        answer: 0,
        fact_fr: "Le mode sombre est temporaire : il ne remplace pas votre thème habituel.",
        fact_en: "Dark mode is temporary: it does not replace your usual theme."
    },
    {
        q_fr: "Défi bilingue : que signifie « Retour côté français » en anglais ?",
        q_en: "Bilingual challenge: what does « Retour côté français » mean?",
        options_fr: ["Back to the French side", "French breakfast", "Return ticket"],
        options_en: ["Back to the French side", "French breakfast", "Return ticket"],
        answer: 0,
        fact_fr: "« Side » veut dire « côté » : on dirait « Back to the French side ».",
        fact_en: "“Side” means “côté”: you would say “Back to the French side”."
    },
    {
        q_fr: "Vrai ou faux : sous la Manche, il y a deux tunnels pour les trains et un tunnel de service entre les deux.",
        q_en: "True or false: under the Channel there are two rail tunnels and a service tunnel between them.",
        options_fr: ["Vrai", "Faux"],
        options_en: ["True", "False"],
        answer: 0,
        fact_fr: "Les deux tunnels ferroviaires sont reliés par un tunnel de service, utilisé pour la sécurité et l'entretien.",
        fact_en: "The two rail tunnels are linked by a service tunnel, used for safety and maintenance."
    },
    {
        q_fr: "Vrai ou faux : à bord du Shuttle, on reste dans sa voiture pendant la traversée.",
        q_en: "True or false: aboard the Shuttle, you stay in your car during the crossing.",
        options_fr: ["Vrai", "Faux"],
        options_en: ["True", "False"],
        answer: 0,
        fact_fr: "Les voitures roulent directement dans les wagons du Shuttle, sans descendre.",
        fact_en: "Cars drive straight into the Shuttle's carriages, no need to get out."
    }
];

/* ===== État ===== */
const CROSSING_TOTAL_MIN = 35;
const CROSSING_DEMO_SECONDS = 140; /* démo accélérée : 2 min 20 = 35 min */
const CROSSING_STEPS = [
    { min: 0, evt: "depart" },
    { min: 3, evt: "remous" },
    { min: 8, evt: "tunnel_in" },
    { min: 11, evt: "family_open" },
    { min: 14, evt: "offline" },
    { min: 20, evt: "uk" },
    { min: 26, evt: "online" },
    { min: 29, evt: "tunnel_out" },
    { min: 31, evt: "fr" },
    { min: 35, evt: "arrival" }
];

let currentLang = "fr";
let currentRoom = "all";
let currentStatus = "all";
let quizIndex = 0;
let quizScore = 0;
let quizFinished = false;
let quizAnswered = false;
let quizOrder = [];
let quizDeck = [];
let quizResults = [];
let quizChosen = null;
let currentGame = "quiz";
const passport = { quiz: false, memory: false, hunt: false };
const MEMORY_PAIRS = [["Passeport", "Passport"], ["Valise", "Luggage"], ["Billet", "Ticket"], ["Gare", "Station"], ["Voyage", "Journey"], ["Mer", "Sea"]];
let memCards = [];
let memFlipped = [];
let memMatched = new Set();
let memMoves = 0;
let memLock = false;
let memMsg = "";
const HUNT_TARGETS = [
    { id: "exp-1989", clue_fr: "Des documents reliés entre eux et des règles ouvertes à tous : trouvez la fiche de la naissance du Web.", clue_en: "Linked documents and open rules for everyone: find the exhibit on the birth of the Web." },
    { id: "exp-2022", clue_fr: "Du matériel de sport pensé pour que chacun puisse pratiquer, sans abîmer la planète : quelle fiche en parle ?", clue_en: "Sports gear designed so everyone can play without harming the planet: which exhibit is it?" },
    { id: "exp-2040", clue_fr: "Les côtes de la Manche ont besoin d'être protégées : trouvez la fiche sur les littoraux.", clue_en: "The Channel coasts need protecting: find the exhibit about the shorelines." }
];
let huntStarted = false;
let huntIndex = 0;
let huntHint = false;
let huntMsg = "";
const QUIZ_PER_GAME = 6; /* 6 questions tirées parmi toutes celles de la banque : chaque partie est différente */
let simulatedOffline = false;
let tunnelDark = false;
let userTheme = "light";
let statusKey = "tunnel_status_ready";
let totalVisits = null;
let crossingTimer = null;
let crossingStart = 0;
let crossingFired = new Set();
let crossingMinute = 0;
let toastTimer = null;
const openExhibits = new Set();

/* ===== Utilitaires ===== */
const $ = (id) => document.getElementById(id);
const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.fr[key] || key;
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function storedLang() {
    return store.get(KEYS.lang) === "en" ? "en" : "fr";
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/* ===== Annonces claires (zone live + toast + statut) ===== */
function renderStatus() {
    const status = $("tunnel-status");
    if (status) status.textContent = t(statusKey);
}

function announce(key) {
    statusKey = key;
    const msg = t(key);
    renderStatus();

    const live = $("live-region");
    if (live) {
        live.textContent = "";
        setTimeout(() => { live.textContent = msg; }, 60);
    }

    const toast = $("event-toast");
    if (toast) {
        toast.textContent = msg;
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toast.hidden = true; }, 5000);
    }
}

/* ===== Thème (le mode tunnel est temporaire et ne remplace pas votre choix) ===== */
function effectiveTheme() {
    return tunnelDark ? "dark" : userTheme;
}

function renderTheme() {
    document.documentElement.setAttribute("data-theme", effectiveTheme());
    updateThemeButtons();
}

function setTunnel(on) {
    tunnelDark = Boolean(on);
    renderTheme();
}

function updateThemeButtons() {
    const isDark = effectiveTheme() === "dark";
    const btnTheme = $("btn-theme");
    if (btnTheme) {
        btnTheme.textContent = isDark ? t("toggle_theme_light") : t("toggle_theme_dark");
    }
    const btnTunnel = $("btn-evt-tunnel");
    if (btnTunnel) {
        btnTunnel.textContent = tunnelDark ? t("evt_tunnel_exit") : t("evt_tunnel_enter");
        btnTunnel.setAttribute("aria-pressed", String(tunnelDark));
    }
}

function applyFontSize(isLarge, persist = true) {
    document.documentElement.classList.toggle("large-font", Boolean(isLarge));
    if (persist) store.set(KEYS.font, isLarge ? "1" : "0");
    $("btn-font")?.setAttribute("aria-pressed", String(Boolean(isLarge)));
}

/* ===== Langue ===== */
function applyLanguage(lang, persist = true) {
    currentLang = lang === "en" ? "en" : "fr";
    if (persist) store.set(KEYS.lang, currentLang);
    if (!document.documentElement.hasAttribute("data-lang-fixed")) {
        document.documentElement.lang = currentLang;
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
        const value = I18N[currentLang][el.getAttribute("data-i18n")];
        if (value) el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
        const value = I18N[currentLang][el.getAttribute("data-i18n-aria")];
        if (!value) return;
        el.setAttribute("aria-label", value);
        if (el.hasAttribute("title")) el.setAttribute("title", value);
    });

    document.querySelectorAll("[data-lang-block]").forEach((el) => {
        el.hidden = el.getAttribute("data-lang-block") !== currentLang;
    });

    const btnLang = $("btn-lang");
    if (btnLang) {
        const target = currentLang === "fr" ? "en" : "fr";
        btnLang.textContent = target.toUpperCase();
        btnLang.setAttribute("lang", target);
        btnLang.setAttribute("aria-label", currentLang === "fr" ? "Switch to English" : "Passer en français");
    }

    updateThemeButtons();
    updateDiscoveryCounter();
    updateTokenBadge();
    updateAudienceBadge();
    renderStatus();
    renderCrossingLabel();
    renderExhibits();
    renderFamily();
    if (casinoOpen()) renderCasino();
}

/* ===== Compteurs ===== */
function getBestQuizScore() {
    const n = parseInt(store.get(KEYS.bestQuizScore) || "0", 10);
    return Number.isNaN(n) ? 0 : n;
}

function getViewedExhibits() {
    try {
        const raw = JSON.parse(store.get(KEYS.viewedExhibits) || "[]");
        return Array.isArray(raw) ? raw : [];
    } catch (_) {
        return [];
    }
}

function markExhibitViewed(id) {
    const list = new Set(getViewedExhibits());
    const isNew = !list.has(id);
    list.add(id);
    store.set(KEYS.viewedExhibits, JSON.stringify([...list]));
    updateDiscoveryCounter();
    if (isNew) addTokens(VIEW_REWARD); /* lire la frise rapporte un jeton : le casino récompense l'exploration */
}

function updateDiscoveryCounter() {
    const el = $("discovery-counter");
    if (!el) return;
    el.textContent = `${t("discoveries_label")} : ${getViewedExhibits().length} / ${MUSEUM_EXHIBITS.length}`;
}

function updateAudienceBadge() {
    const el = $("audience-counter");
    if (!el) return;
    const value = totalVisits === null ? "—" : String(totalVisits);
    el.textContent = `${t("audience_label")} : ${value}${isOfflineActive() ? t("offline_suffix") : ""}`;
}

/* Mesure d'audience maison, côté serveur : date + page, sans IP ni identifiant.
   Aucune visite comptée si l'utilisateur a refusé ou active « Ne pas suivre ». */
function pageName() {
    return location.pathname.split("/").pop().replace(/\.php$/, "") || "index";
}

async function sendHit() {
    const page = pageName();
    if (!["index", "mentions-legales", "produit"].includes(page)) return;
    const optOut = readChoice() === "refused" || navigator.doNotTrack === "1";
    try {
        const res = optOut
            ? await fetch("api/hit.php", { cache: "no-store" })
            : await fetch("api/hit.php", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: "p=" + encodeURIComponent(page),
                keepalive: true,
                cache: "no-store"
            });
        if (res.ok) totalVisits = (await res.json()).total;
    } catch (_) {
        /* hors-ligne : le badge affiche « — » */
    }
    updateAudienceBadge();
}

/* ===== Réseau ===== */
function isOfflineActive() {
    return !navigator.onLine || simulatedOffline;
}

function updateNetworkBanner() {
    const banner = $("network-banner");
    if (banner) banner.hidden = !isOfflineActive();
    const restore = $("btn-restore-net");
    if (restore) restore.hidden = !simulatedOffline;
    const btnOffline = $("btn-evt-offline");
    if (btnOffline) btnOffline.setAttribute("aria-pressed", String(simulatedOffline));
    updateAudienceBadge();
}

function setSimulatedOffline(value) {
    simulatedOffline = Boolean(value);
    updateNetworkBanner();
}

/* ===== Remous (appliqués aux blocs de page, pas au <body>, pour ne pas déplacer les bandeaux fixes) ===== */
function triggerRemous() {
    if (!reduceMotion() && navigator.vibrate) {
        try { navigator.vibrate([120, 60, 120, 60, 120]); } catch (_) { /* sans vibreur : on ignore */ }
    }
    const targets = document.querySelectorAll(".site-header, #main-content, .site-footer");
    targets.forEach((el) => {
        el.classList.remove("remous-active");
        void el.offsetWidth;
        el.classList.add("remous-active");
    });
    setTimeout(() => targets.forEach((el) => el.classList.remove("remous-active")), 2000);
}

/* ===== Événements de la traversée ===== */
function runEvent(name) {
    const zone = $("family-zone");
    switch (name) {
        case "depart":
            announce("evt_msg_depart");
            break;
        case "remous":
            triggerRemous();
            announce("evt_msg_remous");
            break;
        case "tunnel":
            setTunnel(!tunnelDark);
            announce(tunnelDark ? "evt_msg_tunnel_in" : "evt_msg_tunnel_out");
            break;
        case "tunnel_in":
            setTunnel(true);
            announce("evt_msg_tunnel_in");
            break;
        case "tunnel_out":
            setTunnel(false);
            announce("evt_msg_tunnel_out");
            break;
        case "uk":
            applyLanguage("en", false);
            announce("evt_msg_uk");
            break;
        case "fr":
            applyLanguage("fr", false);
            announce("evt_msg_fr");
            break;
        case "offline_toggle":
            setSimulatedOffline(!simulatedOffline);
            announce(simulatedOffline ? "evt_msg_offline" : "evt_msg_online");
            break;
        case "offline":
            setSimulatedOffline(true);
            announce("evt_msg_offline");
            break;
        case "online":
            setSimulatedOffline(false);
            announce("evt_msg_online");
            break;
        case "family":
        case "family_open": {
            if (!zone) break;
            zone.hidden = name === "family" ? !zone.hidden : false;
            $("btn-evt-family")?.setAttribute("aria-expanded", String(!zone.hidden));
            if (!zone.hidden) renderFamily();
            announce(zone.hidden ? "evt_msg_family_close" : "evt_msg_family_open");
            break;
        }
        case "arrival":
            announce("evt_msg_arrival");
            break;
        default:
            break;
    }
}

function renderCrossingLabel() {
    const label = $("crossing-label");
    if (label) label.textContent = t("crossing_progress").replace("{n}", String(Math.floor(crossingMinute)));
    const bar = $("crossing-progress");
    if (bar) bar.value = crossingMinute;

    /* Indique ce qui va arriver : l'utilisateur comprend tout de suite que les changements sont voulus */
    const next = $("crossing-next");
    if (next) {
        const step = crossingTimer ? CROSSING_STEPS.find((st) => st.min > crossingMinute) : null;
        next.textContent = step
            ? t("crossing_next").replace("{e}", t("nx_" + step.evt)).replace("{m}", String(Math.max(1, Math.ceil(step.min - crossingMinute))))
            : "";
    }
}

function setCrossingUi(running) {
    const start = $("btn-start-crossing");
    if (start) start.disabled = running;
}

function tickCrossing() {
    const elapsed = (performance.now() - crossingStart) / 1000;
    crossingMinute = Math.min(CROSSING_TOTAL_MIN, (elapsed * CROSSING_TOTAL_MIN) / CROSSING_DEMO_SECONDS);
    renderCrossingLabel();

    CROSSING_STEPS.forEach((step, i) => {
        if (crossingMinute >= step.min && !crossingFired.has(i)) {
            crossingFired.add(i);
            runEvent(step.evt);
        }
    });

    if (crossingMinute >= CROSSING_TOTAL_MIN) {
        clearInterval(crossingTimer);
        crossingTimer = null;
        setCrossingUi(false);
    }
}

function resetCrossingState() {
    if (crossingTimer) clearInterval(crossingTimer);
    crossingTimer = null;
    crossingFired = new Set();
    crossingMinute = 0;
    setTunnel(false);
    setSimulatedOffline(false);
    applyLanguage(storedLang(), false);
    setCrossingUi(false);
}

function startCrossing() {
    resetCrossingState();
    crossingStart = performance.now();
    setCrossingUi(true);
    tickCrossing();
    crossingTimer = setInterval(tickCrossing, 250);
}

function stopCrossing() {
    resetCrossingState();
    announce("tunnel_status_ready");
}

/* ===== Quiz familial ===== */
function drawDeck() {
    const copy = QUIZ_QUESTIONS.slice();
    quizDeck = (shuffle(copy) || copy).slice(0, QUIZ_PER_GAME);
    quizResults = [];
}

function newQuestion() {
    if (!quizDeck.length) drawDeck();
    quizOrder = shuffle(quizDeck[quizIndex].options_fr.map((_, i) => i));
    quizAnswered = false;
    quizChosen = null;
}

function quizStamps(total) {
    const icons = Array.from({ length: total }, (_, i) => (quizResults[i] === true ? "🎫" : quizResults[i] === false ? "✖️" : "⚪"));
    const label = t("quiz_stamps").replace("{n}", String(quizResults.filter(Boolean).length)).replace("{t}", String(total));
    return `<p class="quiz-stamps" role="img" aria-label="${escapeHtml(label)}">${icons.join(" ")}</p>`;
}

function quizAnswerBlock(item) {
    const isLast = quizIndex + 1 >= quizDeck.length;
    const fact = currentLang === "en" ? item.fact_en : item.fact_fr;
    return `${fact ? `<p class="quiz-fact"><strong>${escapeHtml(t("quiz_fact"))}</strong> ${escapeHtml(fact)}</p>` : ""}
      <div><button type="button" class="btn btn-primary quiz-next">${escapeHtml(t(isLast ? "quiz_last" : "quiz_next"))}</button></div>`;
}

function bindQuizNext(mount) {
    mount.querySelector(".quiz-next")?.addEventListener("click", () => {
        if (quizIndex + 1 < quizDeck.length) {
            quizIndex += 1;
            newQuestion();
        } else {
            quizFinished = true;
            earnStamp("quiz");
        }
        renderFamilyQuiz(true);
    });
}

function renderFamilyQuiz(moveFocus = false) {
    const mount = $("minigame-mount");
    if (!mount) return;

    if (!quizDeck.length) drawDeck();
    const total = quizDeck.length;
    const best = getBestQuizScore();

    if (quizFinished) {
        const rank = quizScore >= total ? 3 : quizScore >= total - 2 ? 2 : quizScore >= Math.ceil(total / 2) ? 1 : 0;
        mount.innerHTML = `
      <div class="quiz-box">
        <div class="quiz-meta">
          <span>${escapeHtml(t("quiz_done"))}</span>
          <span>${escapeHtml(t("quiz_best"))} : ${best} / ${total}</span>
        </div>
        ${quizStamps(total)}
        <p class="quiz-rank">${escapeHtml(t("quiz_rank_" + rank))}</p>
        <p class="quiz-question" tabindex="-1">${escapeHtml(t("quiz_result").replace("{s}", quizScore).replace("{t}", total))}</p>
        <div><button type="button" id="btn-quiz-replay" class="btn btn-primary">${escapeHtml(t("quiz_replay"))}</button></div>
      </div>`;
        $("btn-quiz-replay")?.addEventListener("click", () => {
            quizIndex = 0;
            quizScore = 0;
            quizFinished = false;
            quizDeck = [];
            newQuestion();
            renderFamilyQuiz(true);
        });
        if (moveFocus) mount.querySelector(".quiz-question")?.focus();
        return;
    }

    if (!quizOrder.length) newQuestion();
    const item = quizDeck[quizIndex];
    const question = currentLang === "en" ? item.q_en : item.q_fr;
    const options = currentLang === "en" ? item.options_en : item.options_fr;

    mount.innerHTML = `
    <div class="quiz-box">
      <div class="quiz-meta">
        <span>${escapeHtml(t("quiz_question"))} ${quizIndex + 1} / ${total}</span>
        <span>${escapeHtml(t("quiz_score"))} : ${quizScore} (${escapeHtml(t("quiz_record"))} : ${best})</span>
      </div>
      ${quizStamps(total)}
      <p class="quiz-question" tabindex="-1">${escapeHtml(question)}</p>
      <div class="quiz-options">
        ${quizOrder.map((i) => {
        const state = quizAnswered ? (i === item.answer ? " is-right" : i === quizChosen ? " is-wrong" : "") : "";
        const mark = quizAnswered ? (i === item.answer ? "✓ " : i === quizChosen ? "✗ " : "") : "";
        return `<button type="button" class="btn btn-secondary quiz-opt${state}" data-opt="${i}"${quizAnswered ? " disabled" : ""}>${mark}${escapeHtml(options[i])}</button>`;
    }).join("")}
      </div>
      <p class="quiz-feedback" role="status" aria-live="polite"></p>
      ${quizAnswered ? quizAnswerBlock(item) : ""}
    </div>`;

    mount.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => answerQuiz(btn, mount));
    });
    bindQuizNext(mount);
    if (moveFocus) mount.querySelector(".quiz-question")?.focus();
}

function answerQuiz(btn, mount) {
    if (quizAnswered) return; /* évite le double comptage */
    quizAnswered = true;

    const item = quizDeck[quizIndex];
    const options = currentLang === "en" ? item.options_en : item.options_fr;
    quizChosen = Number(btn.getAttribute("data-opt"));
    const isRight = quizChosen === item.answer;
    quizResults[quizIndex] = isRight;

    mount.querySelectorAll("[data-opt]").forEach((b) => {
        b.disabled = true;
        const i = Number(b.getAttribute("data-opt"));
        if (i === item.answer) {
            b.classList.add("is-right");
            b.textContent = "✓ " + b.textContent;
        } else if (b === btn) {
            b.classList.add("is-wrong");
            b.textContent = "✗ " + b.textContent;
        }
    });

    if (isRight) {
        quizScore += 1;
        addTokens(1);
        if (quizScore > getBestQuizScore()) store.set(KEYS.bestQuizScore, quizScore);
    }

    const feedback = mount.querySelector(".quiz-feedback");
    if (feedback) {
        feedback.textContent = isRight
            ? t("quiz_right")
            : t("quiz_wrong").replace("{a}", options[item.answer]);
    }

    /* mise à jour sur place (pas de rechargement) pour que le retour soit annoncé aux lecteurs d'écran */
    const stamps = mount.querySelector(".quiz-stamps");
    if (stamps) stamps.outerHTML = quizStamps(quizDeck.length);
    mount.querySelector(".quiz-box")?.insertAdjacentHTML("beforeend", quizAnswerBlock(item));
    bindQuizNext(mount);
    mount.querySelector(".quiz-next")?.focus();
}


/* ===== Casino du Temps : TCG de la frise, boosters, jetons fictifs, croupier adaptatif =====
   Aucun argent réel. Tout est local (hors-ligne, sans API, sans traceur).
   Inspiré des TCG à boosters (choix du paquet, probabilités affichées, « pitié » par rareté, cartes dorées).

   Le « Croupier-Conservateur » est un petit algorithme adaptatif embarqué :
   1. TIRAGE PONDÉRÉ : poids d'une carte = rareté × (manquante 1,6 | possédée 0,35) × (salle la plus faible 1,5) × (salle du booster 3).
   2. PITIÉ : rare+ garantie après 3 paquets sans, épique+ après 8, légendaire après 15, carte dorée après 10.
   3. BLUFF ADAPTATIF : proba de bluff = 35 % → 15 % selon la complétion de l'album, ajustée par la « crédulité »
      du joueur (part de mises placées sur le conseil du croupier) : plus on le suit, plus il bluffe. Bornée à 5–60 %.
   4. RECOMMANDATION HONNÊTE : il oriente vers une fiche non lue de la salle la plus incomplète.
   5. MISES À COTE RÉELLE : le gain d'une mise suit la probabilité exacte de la salle (marge pour la maison) ; il refuse les paris trop sûrs.
   6. DUEL : il glisse un indice (avant/après) qu'il truque avec la même probabilité de bluff, ajustée par la même crédulité.
   7. TRANSPARENCE : les probabilités affichées sont calculées exactement (énumération des paquets possibles) avec ces mêmes poids. */
const TOKENS_START = 10;
const PACK_SIZE = 3;
const BET_COST = 2;
const BUY_PRICE = { common: 8, rare: 14, epic: 22, legendary: 36 };
const SET_REWARD = 10;
const DUEL_DAILY = 6;
const DUPE_REFUND = 1;
const JACKPOT_GAIN = 5;
const FOIL_GAIN = 2;
const STAMP_REWARD = 4;
const VIEW_REWARD = 1;
const FOIL_CHANCE = 0.08;
const PITY_LIMITS = { rare: 3, epic: 8, legendary: 15, foil: 10 };
const FREE_EVERY = 3 * 60 * 1000; /* un booster gratuit toutes les 3 minutes */
const FREE_MAX = 2;
const DEMO_TOKENS = 40; /* « Démarrage rapide » : une seule fois, pour qu'un correcteur pressé voie tout */
/* Roue du Temps : un tour par jour. Poids de base ; le croupier les ajuste selon vos jetons (plus généreux quand vous êtes à sec). */
const WHEEL_SEGMENTS = [
    { id: "t1", tokens: 1, free: 0, w: 30, color: "#64748b" },
    { id: "t2", tokens: 2, free: 0, w: 25, color: "#0f766e" },
    { id: "t3", tokens: 3, free: 0, w: 18, color: "#1d4ed8" },
    { id: "t5", tokens: 5, free: 0, w: 10, color: "#7c3aed" },
    { id: "free", tokens: 0, free: 1, w: 14, color: "#be185d" },
    { id: "t10", tokens: 10, free: 0, w: 3, color: "#d97706" }
];
const WHEEL_BROKE_BELOW = 10; /* en dessous de 10 jetons, la roue devient plus généreuse */
const ROOMS = ["mobilite", "sport", "energie", "numerique"];
const TIERS = ["common", "rare", "epic", "legendary"];
const RARITY_LEGENDARY = ["exp-2046-duo", "exp-1989", "exp-1957", "exp-2026-artemis2", "exp-2022-nif"];
const RARITY_EPIC = ["exp-1969", "exp-1994", "exp-2012", "exp-2021-webb", "exp-2020-arnm", "exp-2022-chatgpt"];
const RARITY_RARE = ["exp-1980", "exp-2015", "exp-2040", "exp-2046-horizon", "exp-2016-ondes", "exp-2016-gothard", "exp-2023-casgevy", "exp-2024-paris", "exp-2028-artemis4"];
const RARITY_WEIGHT = { common: 10, rare: 4, epic: 2, legendary: 1 };
const BOOSTERS = [
    { id: "mix", room: null, cost: 5, icon: "🎴" },
    { id: "mobilite", room: "mobilite", cost: 6, icon: "🚆" },
    { id: "sport", room: "sport", cost: 6, icon: "🚴" },
    { id: "energie", room: "energie", cost: 6, icon: "⚡" },
    { id: "numerique", room: "numerique", cost: 6, icon: "🛰️" },
    { id: "free", room: null, cost: 0, icon: "🎁", free: true }
];
const CARD_EMOJI = {
    "exp-1950": "🖥️", "exp-1957": "🛰️", "exp-1960": "🏅", "exp-1969": "🚀", "exp-1980": "💉",
    "exp-1981": "🚄", "exp-1987": "🌍", "exp-1989": "🌐", "exp-1994": "🚆", "exp-2006": "🤝",
    "exp-2012": "🧬", "exp-2014": "🚉", "exp-2015": "🌡️", "exp-2022": "🚴", "exp-2028": "⚡",
    "exp-2034": "🚲", "exp-2040": "🌊", "exp-2044": "🔭", "exp-2046-duo": "✦", "exp-2046-horizon": "🏙️",
    "exp-2016-ondes": "🌌", "exp-2016-gothard": "⛰️", "exp-2020-arnm": "🧪", "exp-2021-webb": "🌠", "exp-2022-chatgpt": "💬",
    "exp-2022-nif": "☀️", "exp-2023-casgevy": "🩸", "exp-2024-paris": "🥇", "exp-2025-ees": "🛂", "exp-2026-artemis2": "🌙",
    "exp-2026-roadster": "🏎️", "exp-2026-gpe": "🚇", "exp-2028-artemis4": "👨‍🚀", "exp-2029-apophis": "☄️",
    "exp-2030-alpes": "⛷️", "exp-2030-enr": "🌬️", "exp-2034-iter": "⚛️"
};

let casinoPack = null;
let casinoBet = null;
let casinoAdvice = null;
let casinoBooster = "mix";
let casinoMsg = "";
let soundOn = false;
let audioCtx = null;
let eggBuffer = "";
let freeTimer = null;
let lastFreeN = -1;

function exhibitById(id) { return MUSEUM_EXHIBITS.find((e) => e.id === id); }
function rarityOf(id) { return RARITY_LEGENDARY.includes(id) ? "legendary" : RARITY_EPIC.includes(id) ? "epic" : RARITY_RARE.includes(id) ? "rare" : "common"; }
function tierOf(id) { return TIERS.indexOf(rarityOf(id)); }
function cardEmoji(id) { return CARD_EMOJI[id] || "🃏"; }
function roomLabel(room) { return t("room_" + room); }
function exTitle(item) { return currentLang === "en" ? item.title_en : item.title_fr; }
function clamp(x, lo, hi) { return Math.min(hi, Math.max(lo, x)); }
function pctText(x) { const s = x.toFixed(1); return currentLang === "fr" ? s.replace(".", ",") : s; }
function fmtTime(ms) { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
function readJson(key, fallback) {
    try {
        const v = JSON.parse(store.get(key) || "null");
        return v && typeof v === "object" && !Array.isArray(v) ? v : fallback;
    } catch (_) { return fallback; }
}
function selectedBooster() { return BOOSTERS.find((b) => b.id === casinoBooster) || BOOSTERS[0]; }
function boosterCost(b) { return b.cost + (casinoBet ? BET_COST : 0); }
function packBusy() { return Boolean(casinoPack) && (casinoPack.tearing || casinoPack.flipped.size < casinoPack.cards.length); }

function getTokens() {
    const raw = store.get(KEYS.tokens);
    if (raw === null) return TOKENS_START;
    const n = parseInt(raw, 10);
    return Number.isNaN(n) ? TOKENS_START : Math.max(0, n);
}

function updateTokenBadge() {
    const el = $("token-counter");
    if (!el) return;
    const n = getTokens();
    el.textContent = `🪙 ${t("tokens_label")} : ${n}`;
    const label = `${t("tokens_label")} : ${n}. ${t("game_casino")}`;
    el.setAttribute("aria-label", label);
    el.setAttribute("title", label);
}

function setTokens(n) {
    store.set(KEYS.tokens, Math.max(0, Math.round(n)));
    updateTokenBadge();
}

function addTokens(n) {
    if (!n) return;
    setTokens(getTokens() + n);
    const live = $("token-live");
    if (live) {
        const msg = t("tok_gain").replace("{n}", String(n)).replace("{t}", String(getTokens()));
        live.textContent = "";
        setTimeout(() => { live.textContent = msg; }, 60);
    }
}

function getCollection() { return readJson(KEYS.cards, {}); }
function saveCollection(c) { store.set(KEYS.cards, JSON.stringify(c)); }
function getFoils() { const f = getCollection().__foil; return f && typeof f === "object" ? f : {}; }
function ownedCount() { const c = getCollection(); return MUSEUM_EXHIBITS.filter((e) => c[e.id] > 0).length; }

function getPity() {
    const p = readJson(KEYS.pity, {}); /* ancien format (simple nombre) : ignoré, repart de zéro */
    const n = (k) => Math.max(0, parseInt(p[k], 10) || 0);
    return { rare: n("rare"), epic: n("epic"), legendary: n("legendary"), foil: n("foil") };
}

/* Boosters gratuits : 1 en stock au départ, +1 toutes les 3 min, 2 au maximum (horodatage local, comme les jetons). */
function getFree() {
    const now = Date.now();
    const s = readJson(KEYS.free, null);
    let n = s ? Number(s.n) : 1;
    let at = s ? Number(s.t) : now;
    if (!Number.isFinite(n)) n = 1;
    if (!Number.isFinite(at)) at = now;
    if (!s) store.set(KEYS.free, JSON.stringify({ n, t: at }));
    if (n >= FREE_MAX) {
        at = now;
    } else {
        const gained = Math.floor((now - at) / FREE_EVERY);
        if (gained > 0) {
            n = Math.min(FREE_MAX, n + gained);
            at = n >= FREE_MAX ? now : at + gained * FREE_EVERY;
            store.set(KEYS.free, JSON.stringify({ n, t: at }));
        }
    }
    return { n, at, next: n >= FREE_MAX ? 0 : Math.max(0, at + FREE_EVERY - now) };
}

/* ----- Croupier : profil du joueur, conseil, bluff ----- */
function getProfile() {
    const p = readJson(KEYS.croupier, {});
    return { bets: Math.max(0, parseInt(p.bets, 10) || 0), follows: Math.max(0, parseInt(p.follows, 10) || 0) };
}
function credulity(p) { return p.bets < 3 ? 0.5 : p.follows / p.bets; } /* a priori neutre tant qu'on manque de données */
function bluffProbability() {
    const progress = ownedCount() / MUSEUM_EXHIBITS.length;
    const base = 0.35 - 0.2 * progress; /* 35 % → 15 % quand l'album se remplit */
    return clamp(base + 0.3 * (credulity(getProfile()) - 0.5), 0.05, 0.6);
}

function roomProgress() {
    const c = getCollection();
    return ROOMS.map((room) => {
        const all = MUSEUM_EXHIBITS.filter((e) => e.room === room);
        const own = all.filter((e) => c[e.id] > 0).length;
        return { room, own, total: all.length, ratio: all.length ? own / all.length : 1 };
    });
}

function weakestRoom() {
    const p = roomProgress();
    const min = Math.min(...p.map((r) => r.ratio));
    const pool = p.filter((r) => r.ratio === min);
    return pool[Math.floor(Math.random() * pool.length)].room;
}

function newAdvice() {
    /* On tire ici seulement la salle la plus faible, la décision de bluffer et un aléa : la salle conseillée dépend du booster choisi (voir adviceView). */
    casinoAdvice = { weak: weakestRoom(), bluffP: bluffProbability(), bluff: false, pick: Math.random() };
    casinoAdvice.bluff = Math.random() < casinoAdvice.bluffP;
}

/* Ce que le croupier dit vraiment pour un booster donné. Il ne désigne JAMAIS une salle dont la mise est refusée (cote trop basse) :
   vrai conseil = la salle la plus probable parmi les mises ouvertes ; bluff = une autre salle ouverte. Sans autre salle ouverte, il ne peut pas bluffer. */
function adviceView(advice, booster) {
    const st = packStats(booster, advice.weak);
    const open = ROOMS.filter((r) => betGain(st.room[r]) >= 1);
    if (!open.length) return { honest: null, said: null, bluff: false, open };
    const honest = open.reduce((a, b) => (st.room[b] > st.room[a] ? b : a));
    const others = open.filter((r) => r !== honest);
    const bluff = advice.bluff && others.length > 0;
    const said = bluff ? others[Math.floor(advice.pick * others.length)] : honest;
    return { honest, said, bluff, open };
}

/* ----- Tirage ----- */
function cardWeight(e, coll, weakRoom, booster) {
    return RARITY_WEIGHT[rarityOf(e.id)]
        * (coll[e.id] > 0 ? 0.35 : 1.6)
        * (e.room === weakRoom ? 1.5 : 1)
        * (booster.room && e.room === booster.room ? 3 : 1);
}

function pickWeighted(list) {
    const total = list.reduce((s, p) => s + p.w, 0);
    let r = Math.random() * total;
    for (const p of list) { r -= p.w; if (r <= 0) return p.id; }
    return list[list.length - 1].id;
}

function drawPack(booster, weakRoom) {
    const coll = getCollection();
    const pity = getPity();
    const pool = MUSEUM_EXHIBITS.map((e) => ({ id: e.id, w: cardWeight(e, coll, weakRoom, booster) }));
    const picks = [];
    for (let i = 0; i < PACK_SIZE; i++) picks.push(pickWeighted(pool.filter((p) => !picks.includes(p.id))));
    let pityHit = null;
    let foilPity = false;
    const ensure = (minTier) => { /* pitié : remplace la carte la plus faible par une carte du palier garanti */
        if (picks.some((id) => tierOf(id) >= minTier)) return;
        let low = 0;
        picks.forEach((id, i) => { if (tierOf(id) < tierOf(picks[low])) low = i; });
        picks[low] = pickWeighted(pool.filter((p) => tierOf(p.id) >= minTier && !picks.includes(p.id)));
        pityHit = TIERS[minTier];
    };
    if (pity.rare >= PITY_LIMITS.rare) ensure(1);
    if (pity.epic >= PITY_LIMITS.epic) ensure(2);
    if (pity.legendary >= PITY_LIMITS.legendary) ensure(3);
    const foil = picks.map(() => Math.random() < FOIL_CHANCE);
    if (pity.foil >= PITY_LIMITS.foil && !foil.some(Boolean)) {
        let best = 0;
        picks.forEach((id, i) => { if (tierOf(id) > tierOf(picks[best])) best = i; });
        foil[best] = true;
        foilPity = true;
    }
    return { cards: picks.map((id, i) => ({ id, foil: foil[i] })), pityHit, foilPity };
}

/* Statistiques exactes d'un paquet : énumération de tous les paquets ordonnés (n×(n−1)×(n−2), n = nombre de cartes) ordonnés possibles avec les poids du tirage (hors garanties).
   Donne P(au moins une carte de la rareté / de la salle) et P(la carte est dans le paquet), en %. Mémorisé tant que l'album ne change pas. */
const statsCache = {};
function packStats(booster, weakRoom) {
    const coll = getCollection();
    const key = booster.id + "|" + weakRoom + "|" + MUSEUM_EXHIBITS.map((e) => (coll[e.id] > 0 ? 1 : 0)).join("");
    if (statsCache[key]) return statsCache[key];
    const pool = MUSEUM_EXHIBITS.map((e) => ({ id: e.id, tier: tierOf(e.id), room: e.room, w: cardWeight(e, coll, weakRoom, booster) }));
    const W = pool.reduce((s, p) => s + p.w, 0);
    const tier = [0, 0, 0, 0];
    const room = {};
    const card = {};
    ROOMS.forEach((r) => { room[r] = 0; });
    pool.forEach((p) => { card[p.id] = 0; });
    for (let i = 0; i < pool.length; i++) {
        for (let j = 0; j < pool.length; j++) {
            if (j === i) continue;
            for (let k = 0; k < pool.length; k++) {
                if (k === i || k === j) continue;
                const p = (pool[i].w / W) * (pool[j].w / (W - pool[i].w)) * (pool[k].w / (W - pool[i].w - pool[j].w));
                const trio = [pool[i], pool[j], pool[k]];
                new Set(trio.map((x) => x.tier)).forEach((tr) => { tier[tr] += p; });
                new Set(trio.map((x) => x.room)).forEach((r) => { room[r] += p; });
                trio.forEach((x) => { card[x.id] += p; });
            }
        }
    }
    const res = {
        tier: tier.map((x) => x * 100),
        room: Object.fromEntries(Object.entries(room).map(([k, v]) => [k, v * 100])),
        card: Object.fromEntries(Object.entries(card).map(([k, v]) => [k, v * 100]))
    };
    statsCache[key] = res;
    return res;
}
function packOdds(booster, weakRoom) { return packStats(booster, weakRoom).tier; }

/* Gain d'une mise sur une salle : suit la probabilité réelle, avec une marge pour la maison (arrondi vers le bas).
   0 = cote trop basse : le croupier refuse les paris trop sûrs. */
function betGain(roomPct) {
    const p = clamp(roomPct / 100, 0.02, 0.98);
    return clamp(Math.floor(BET_COST * (1 - p) / p * 0.95), 0, 12);
}

/* ----- Salles complètes, marché, duel chronologique ----- */
let buyPending = null;
let casinoDuel = null;

function getSets() {
    try { const v = JSON.parse(store.get(KEYS.sets) || "[]"); return Array.isArray(v) ? v : []; } catch (_) { return []; }
}
function checkSets() { /* bonus unique par salle complétée */
    const claimed = getSets();
    const fresh = roomProgress().filter((r) => r.total && r.own === r.total && !claimed.includes(r.room)).map((r) => r.room);
    if (fresh.length) {
        store.set(KEYS.sets, JSON.stringify(claimed.concat(fresh)));
        addTokens(fresh.length * SET_REWARD);
    }
    return fresh;
}
function setMsg(rooms) { return rooms.map((r) => t("cas_set_done").replace("{r}", roomLabel(r)).replace("{n}", String(SET_REWARD))).join(" "); }
function bumpProfile(followed) { /* le croupier apprend si on suit ses conseils (mises et duels) */
    const prof = getProfile();
    store.set(KEYS.croupier, JSON.stringify({ bets: prof.bets + 1, follows: prof.follows + (followed ? 1 : 0) }));
}

function buyCard(id) {
    const item = exhibitById(id);
    if (!item) return;
    const price = BUY_PRICE[rarityOf(id)];
    const coll = getCollection();
    buyPending = null;
    if (coll[id] > 0) { renderCasino(); return; }
    if (getTokens() < price) {
        casinoMsg = t("cas_buy_short").replace("{p}", String(price));
        say(casinoMsg);
        renderCasino();
        return;
    }
    coll[id] = 1;
    saveCollection(coll);
    setTokens(getTokens() - price);
    const sets = checkSets();
    casinoMsg = t("cas_buy_done").replace("{title}", exTitle(item)).replace("{p}", String(price)) + (sets.length ? " " + setMsg(sets) : "");
    say(casinoMsg);
    beep([392, 523]);
    renderCasino(`[data-goto="${id}"]`);
}

function yearNum(item) { return Math.floor(item.t || parseInt(item.year, 10) || 0); }
function duelToday() {
    const d = new Date().toISOString().slice(0, 10);
    const s = readJson(KEYS.duel, {});
    return { d, n: s.d === d ? Math.max(0, parseInt(s.n, 10) || 0) : 0 };
}
function newDuel() {
    const facts = MUSEUM_EXHIBITS;
    const a = facts[Math.floor(Math.random() * facts.length)];
    const others = facts.filter((e) => yearNum(e) !== yearNum(a));
    const b = others[Math.floor(Math.random() * others.length)];
    const truth = yearNum(b) > yearNum(a) ? "after" : "before";
    const bluff = Math.random() < bluffProbability(); /* même profil de crédulité que pour les mises */
    casinoDuel = { a: a.id, b: b.id, truth, bluff, hint: bluff ? (truth === "after" ? "before" : "after") : truth, result: null };
}
function answerDuel(guess) {
    const d = casinoDuel;
    const day = duelToday();
    if (!d || d.result || day.n >= DUEL_DAILY) return;
    store.set(KEYS.duel, JSON.stringify({ d: day.d, n: day.n + 1 }));
    const correct = guess === d.truth;
    if (correct) addTokens(1); else setTokens(getTokens() - 1);
    bumpProfile(guess === d.hint);
    d.result = { correct };
    const b = exhibitById(d.b);
    say(t(correct ? "duel_right" : "duel_wrong").replace("{b}", exTitle(b)).replace("{yb}", b.year) + " " + t(d.bluff ? "duel_bluff_yes" : "duel_bluff_no"));
    beep(correct ? [523, 659] : [330, 262]);
    renderCasino("#btn-duel-next");
}

function duelHtml() {
    if (!casinoDuel) newDuel();
    const d = casinoDuel;
    const a = exhibitById(d.a);
    const b = exhibitById(d.b);
    const day = duelToday();
    let body;
    if (d.result) {
        body = `<p class="quiz-fact">${escapeHtml(t(d.result.correct ? "duel_right" : "duel_wrong").replace("{b}", exTitle(b)).replace("{yb}", b.year))} ${escapeHtml(t(d.bluff ? "duel_bluff_yes" : "duel_bluff_no"))}</p>
          <div><button type="button" id="btn-duel-next" class="btn btn-secondary">${escapeHtml(t("duel_next"))}</button></div>`;
    } else if (day.n >= DUEL_DAILY) {
        body = `<p class="casino-small">${escapeHtml(t("duel_limit"))}</p>`;
    } else {
        body = `<p class="quiz-question">${escapeHtml(t("duel_q").replace("{b}", exTitle(b)).replace("{a}", exTitle(a)).replace("{y}", a.year))}</p>
          <p class="croupier-bubble"><strong>${escapeHtml(t("cas_croupier"))}</strong> ${escapeHtml(t("duel_hint").replace("{h}", t("duel_w_" + d.hint)))}</p>
          <div class="room-filters" role="group" aria-label="${escapeHtml(t("duel_title"))}">
            <button type="button" class="btn btn-chip" data-duel="before">${escapeHtml(t("duel_before").replace("{y}", a.year))}</button>
            <button type="button" class="btn btn-chip" data-duel="after">${escapeHtml(t("duel_after").replace("{y}", a.year))}</button>
          </div>`;
    }
    return `<h3 class="casino-album-title">🎲 ${escapeHtml(t("duel_title"))}</h3>
      <p class="casino-small">${escapeHtml(t("duel_intro"))} ${escapeHtml(t("duel_left").replace("{n}", String(day.n)).replace("{m}", String(DUEL_DAILY)))}</p>
      ${body}`;
}

function whyHtml() {
    const p = casinoPack;
    if (!p || !p.why) return "";
    const rows = p.cards.map((c, i) => {
        const state = p.fresh.includes(c.id) ? t("cas_new") : t("cas_dupe");
        return `<li>${escapeHtml(exTitle(exhibitById(c.id)))} : ${escapeHtml(t("cas_why_prob").replace("{p}", pctText(p.why.incl[i])))} ${escapeHtml(state)}${c.foil ? ", " + escapeHtml(t("cas_foil")) : ""}.</li>`;
    }).join("");
    const lines = [];
    if (p.why.pityHit) lines.push(t("cas_why_pity").replace("{r}", t("rar_" + p.why.pityHit)));
    if (p.why.foilPity) lines.push(t("cas_why_foilpity"));
    lines.push(t("cas_why").replace("{m}", String(p.missing)).replace("{r}", roomLabel(p.advice.weak)));
    return `<details class="croupier-explain" open><summary>${escapeHtml(t("cas_why_title"))}</summary><ul>${rows}</ul><p class="casino-small">${escapeHtml(lines.join(" "))}</p></details>`;
}

function beep(freqs) {
    if (!soundOn) return;
    try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = audioCtx || new AC();
        let at = audioCtx.currentTime;
        freqs.forEach((f) => {
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.frequency.value = f;
            g.gain.value = 0.04;
            o.connect(g);
            g.connect(audioCtx.destination);
            o.start(at);
            o.stop(at + 0.11);
            at += 0.13;
        });
    } catch (_) { /* son indisponible : on ignore */ }
}

function openPack() {
    if (packBusy()) return;
    const b = selectedBooster();
    if (b.free && getFree().n < 1) {
        casinoMsg = t("cas_free_wait").replace("{s}", fmtTime(getFree().next));
        renderCasino();
        return;
    }
    if (!casinoAdvice) newAdvice();
    const advice = casinoAdvice;
    const stats = packStats(b, advice.weak); /* calculées AVANT le tirage : ce sont les chances que vous aviez réellement */
    if (casinoBet && betGain(stats.room[casinoBet]) < 1) casinoBet = null; /* cote devenue trop basse après un changement de booster */
    const bet = casinoBet;
    const view = adviceView(advice, b);
    const cost = boosterCost(b);
    if (getTokens() < cost) {
        casinoMsg = t("cas_no_tokens");
        renderCasino();
        return;
    }
    const ownedBefore = ownedCount();
    const draw = drawPack(b, advice.weak);
    const cards = draw.cards;
    const coll = getCollection();
    const foils = coll.__foil && typeof coll.__foil === "object" ? coll.__foil : {};
    const fresh = [];
    const freshFoil = [];
    let dupes = 0;
    cards.forEach((c) => {
        if (coll[c.id] > 0) dupes += 1; else fresh.push(c.id);
        coll[c.id] = (coll[c.id] || 0) + 1;
        if (c.foil && !foils[c.id]) { foils[c.id] = 1; freshFoil.push(c.id); }
    });
    coll.__foil = foils;
    saveCollection(coll);

    if (b.free) { const f = getFree(); store.set(KEYS.free, JSON.stringify({ n: f.n - 1, t: f.n >= FREE_MAX ? Date.now() : f.at })); }

    const pity = getPity();
    const maxTier = Math.max(...cards.map((c) => tierOf(c.id)));
    store.set(KEYS.pity, JSON.stringify({
        rare: maxTier >= 1 ? 0 : pity.rare + 1,
        epic: maxTier >= 2 ? 0 : pity.epic + 1,
        legendary: maxTier >= 3 ? 0 : pity.legendary + 1,
        foil: cards.some((c) => c.foil) ? 0 : pity.foil + 1
    }));

    if (bet) bumpProfile(bet === view.said); /* le croupier apprend : a-t-on suivi son conseil ? */

    const jackpot = maxTier >= 3;
    const betG = bet ? betGain(stats.room[bet]) : 0;
    const betWon = Boolean(bet) && cards.some((c) => exhibitById(c.id).room === bet);
    const gain = dupes * DUPE_REFUND + (jackpot ? JACKPOT_GAIN : 0) + (betWon ? BET_COST + betG : 0) + freshFoil.length * FOIL_GAIN;
    setTokens(getTokens() - cost + gain);
    const newSets = checkSets();
    casinoPack = {
        cards, flipped: new Set(), fresh, freshFoil, dupes, jackpot, bet, betWon, betG, gain, advice: Object.assign({}, advice, view), booster: b, newSets,
        missing: MUSEUM_EXHIBITS.length - ownedBefore, tearing: !reduceMotion(), msg: "",
        why: { incl: cards.map((c) => stats.card[c.id]), pityHit: draw.pityHit, foilPity: draw.foilPity }
    };
    casinoBet = null;
    casinoAdvice = null;
    casinoMsg = "";
    buyPending = null;
    beep([330, 440]);
    say(t("cas_tear"));
    if (casinoPack.tearing) {
        renderCasino();
        setTimeout(() => {
            if (casinoPack) casinoPack.tearing = false;
            renderCasino('[data-flip="0"]');
        }, 900);
    } else {
        renderCasino('[data-flip="0"]');
    }
}

/* ----- Roue du Temps : un tour par jour, réglée par le croupier selon vos jetons ----- */
let wheelAngle = 0;
let wheelAnim = null;
let wheelSpinning = false;

function todayKey() { return new Date().toLocaleDateString("sv-SE"); } /* AAAA-MM-JJ, jour local */
function wheelSpunToday() { const s = readJson(KEYS.wheel, {}); return s.d === todayKey() ? s : null; }
function wheelLabel(seg) { return seg.free ? t("wheel_seg_free") : t("wheel_seg_t").replace("{n}", String(seg.tokens)); }
function wheelGenerosity() { return clamp((WHEEL_BROKE_BELOW - getTokens()) / WHEEL_BROKE_BELOW, 0, 1); } /* 0 = à l'aise, 1 = à sec */

/* Probabilités exactes de chaque segment : poids de base, puis le croupier rogne le petit gain et gonfle les gros quand vous êtes à sec. */
function wheelOdds() {
    const g = wheelGenerosity();
    const rows = WHEEL_SEGMENTS.map((seg) => {
        const reward = seg.tokens + seg.free * 4; /* un booster gratuit vaut environ 4 jetons */
        const factor = reward <= 1 ? 1 - 0.8 * g : 1 + 1.5 * g * (reward / 10);
        return Object.assign({}, seg, { w2: seg.w * factor });
    });
    const W = rows.reduce((a, r) => a + r.w2, 0);
    return rows.map((r) => Object.assign(r, { p: r.w2 / W }));
}

function spinWheel() {
    if (wheelSpinning || wheelSpunToday()) return;
    const odds = wheelOdds();
    let r = Math.random();
    let win = odds[odds.length - 1];
    for (const o of odds) { r -= o.p; if (r <= 0) { win = o; break; } }
    store.set(KEYS.wheel, JSON.stringify({ d: todayKey(), seg: win.id })); /* le tour est consommé tout de suite : pas de double tirage */
    let start = 0;
    for (const o of odds) { if (o.id === win.id) break; start += o.p * 360; }
    const target = start + win.p * 360 * (0.15 + Math.random() * 0.7); /* un point du segment gagnant, mesuré depuis le haut */
    const base = Math.ceil(wheelAngle / 360) * 360;
    const to = base + (reduceMotion() ? 0 : 360 * 4) + (360 - target);
    wheelAnim = reduceMotion() ? null : { from: wheelAngle, to };
    wheelAngle = to;
    wheelSpinning = true;
    casinoMsg = "";
    say(t("wheel_spinning"));
    renderCasino("#btn-cas-spin");
    setTimeout(() => {
        wheelSpinning = false;
        if (win.free) {
            const f = getFree();
            if (f.n < FREE_MAX) {
                store.set(KEYS.free, JSON.stringify({ n: f.n + 1, t: f.n + 1 >= FREE_MAX ? Date.now() : f.at }));
                casinoMsg = t("wheel_won_free");
            } else {
                addTokens(4);
                casinoMsg = t("wheel_won_free_full");
            }
        } else {
            addTokens(win.tokens);
            casinoMsg = t("wheel_won_t").replace("{r}", wheelLabel(win)).replace("{n}", String(win.tokens));
        }
        say(casinoMsg);
        beep(win.tokens >= 5 ? [523, 659, 784] : [392, 523]);
        const hadFocus = document.activeElement && document.activeElement.id === "btn-cas-spin";
        renderCasino(hadFocus ? "#btn-cas-spin" : null);
    }, reduceMotion() ? 0 : 3400);
}

function wheelHtml() {
    const odds = wheelOdds();
    const spun = wheelSpunToday();
    const pt = (deg) => [50 + 48 * Math.sin(deg * Math.PI / 180), 50 - 48 * Math.cos(deg * Math.PI / 180)];
    let acc = 0;
    const paths = odds.map((o) => {
        const a0 = acc * 360;
        acc += o.p;
        const a1 = acc * 360;
        const [x0, y0] = pt(a0);
        const [x1, y1] = pt(a1);
        return `<path d="M50 50 L${x0.toFixed(2)} ${y0.toFixed(2)} A48 48 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${o.color}" stroke="#fff" stroke-width="0.6"></path>`;
    }).join("");
    const legend = odds.map((o) => `<li><span class="wheel-swatch" style="background:${o.color}" aria-hidden="true"></span><span>${escapeHtml(wheelLabel(o))}</span><strong>${pctText(o.p * 100)} %</strong></li>`).join("");
    const done = spun ? WHEEL_SEGMENTS.find((x) => x.id === spun.seg) : null;
    const status = wheelSpinning ? t("wheel_spinning") : done ? t("wheel_done").replace("{r}", wheelLabel(done)) : "";
    return `<section class="wheel-box" aria-labelledby="wheel-title">
      <h3 class="casino-album-title" id="wheel-title">${escapeHtml(t("wheel_title"))}</h3>
      <p class="casino-small">${escapeHtml(t("wheel_intro"))}</p>
      <div class="wheel-layout">
        <div class="wheel-wrap">
          <svg id="wheel-rotor" class="wheel-rotor" viewBox="0 0 100 100" role="img" aria-label="${escapeHtml(t("wheel_aria"))}">${paths}</svg>
          <span class="wheel-pointer" aria-hidden="true">▼</span>
        </div>
        <div class="wheel-side">
          <ul class="wheel-list">${legend}</ul>
          <p class="casino-small">${escapeHtml(t("wheel_gen").replace("{t}", String(getTokens())).replace("{g}", String(Math.round(wheelGenerosity() * 100))))}</p>
          <button type="button" id="btn-cas-spin" class="btn btn-primary"${spun || wheelSpinning ? ' aria-disabled="true"' : ""}>${escapeHtml(t("wheel_spin"))}</button>
          <p class="casino-small" role="status">${escapeHtml(status)}</p>
        </div>
      </div>
    </section>`;
}

/* ----- Démarrage rapide (démo) : une seule fois par appareil ----- */
function demoUsed() { return store.get(KEYS.demo) === "1"; }
function quickStart() {
    if (demoUsed()) return;
    store.set(KEYS.demo, "1");
    addTokens(DEMO_TOKENS);
    casinoMsg = t("demo_done").replace("{n}", String(DEMO_TOKENS));
    say(casinoMsg);
    beep([523, 659, 784]);
    renderCasino("#btn-cas-open");
}

/* ----- État des cartes sur la frise (cadre doré pour une carte dorée possédée) ----- */
function cardStateText(id) {
    const n = getCollection()[id] || 0;
    if (!n) return t("card_state_none");
    return t(getFoils()[id] ? "card_state_foil" : "card_state_own").replace("{n}", String(n));
}

function refreshCardFrames() {
    const coll = getCollection();
    const foils = getFoils();
    document.querySelectorAll(".timeline-step[data-id]").forEach((el) => {
        const id = el.getAttribute("data-id");
        if (!exhibitById(id)) return;
        el.classList.toggle("has-card", coll[id] > 0);
        el.classList.toggle("has-foil", Boolean(foils[id]));
        const line = el.querySelector(".card-state");
        if (line) line.textContent = cardStateText(id);
    });
}

function cardLabel(card, n) {
    const item = exhibitById(card.id);
    let state = casinoPack && casinoPack.fresh.includes(card.id) ? t("cas_new") : t("cas_dupe");
    if (card.foil) state += ", " + t("cas_foil");
    return t("cas_card_up").replace("{n}", String(n)).replace("{title}", exTitle(item)).replace("{year}", item.year).replace("{rar}", t("rar_" + rarityOf(card.id))).replace("{state}", state);
}

function finishPack() {
    const p = casinoPack;
    const parts = [t("cas_sum").replace("{n}", String(p.fresh.length)).replace("{d}", String(p.dupes)).replace("{g}", String(p.gain))];
    if (p.jackpot) parts.push(t("cas_jackpot"));
    if (p.freshFoil.length) parts.push(t("cas_foil_new"));
    if (p.bet) parts.push(p.betWon ? t("cas_bet_won").replace("{g}", String(p.betG)) : t("cas_bet_lost").replace("{r}", roomLabel(p.bet)));
    if (p.newSets.length) parts.push(setMsg(p.newSets));
    if (p.advice.said) parts.push(p.advice.bluff ? t("cas_bluff_yes").replace("{w}", roomLabel(p.advice.honest)) : t("cas_bluff_no"));
    p.msg = parts.join(" ");
    say(p.msg);
    beep(p.jackpot ? [523, 659, 784, 1047] : [392, 523]);
}

function flipCard(i) {
    if (!casinoPack || casinoPack.tearing || casinoPack.flipped.has(i)) return;
    casinoPack.flipped.add(i);
    const done = casinoPack.flipped.size >= casinoPack.cards.length;
    if (done) finishPack(); else say(cardLabel(casinoPack.cards[i], i + 1));
    if (tierOf(casinoPack.cards[i].id) >= 2) beep([660, 880]);
    renderCasino(`[data-flip="${i}"]`);
}

function revealAll() {
    if (!casinoPack || casinoPack.tearing) return;
    casinoPack.cards.forEach((_, i) => casinoPack.flipped.add(i));
    finishPack();
    renderCasino("#btn-cas-open");
}

function cardArt(item) {
    return item.img ? `<img src="${escapeHtml(item.img)}" alt="" loading="lazy" />` : `<span class="tcg-emoji" aria-hidden="true">${cardEmoji(item.id)}</span>`;
}

function tcgCardHtml(card, faceUp, idx) {
    if (!faceUp) {
        return `<button type="button" class="tcg-card is-back" data-flip="${idx}" aria-label="${escapeHtml(t("cas_card_down").replace("{n}", String(idx + 1)))}"><span class="tcg-back-logo" aria-hidden="true">✦</span></button>`;
    }
    const item = exhibitById(card.id);
    const r = rarityOf(card.id);
    const isNew = casinoPack && casinoPack.fresh.includes(card.id);
    return `<button type="button" class="tcg-card is-face rarity-${r}${card.foil ? " is-foil" : ""}" data-flip="${idx}" aria-disabled="true" aria-label="${escapeHtml(cardLabel(card, idx + 1))}">
      <span class="tcg-art" aria-hidden="true">${cardArt(item)}</span>
      <span class="tcg-year" aria-hidden="true">${escapeHtml(item.year)}</span>
      <span class="tcg-name" aria-hidden="true">${escapeHtml(exTitle(item))}</span>
      <span class="tcg-rar" aria-hidden="true">${card.foil ? "✨ " : ""}${escapeHtml(t("rar_" + r))} · ${escapeHtml(t(isNew ? "cas_new" : "cas_dupe"))}</span>
    </button>`;
}

function albumHtml() {
    const coll = getCollection();
    const foils = getFoils();
    return MUSEUM_EXHIBITS.map((item) => {
        const n = coll[item.id] || 0;
        const r = rarityOf(item.id);
        const title = exTitle(item);
        if (n > 0) {
            const label = t("cas_album_card").replace("{title}", title).replace("{year}", item.year).replace("{rar}", t("rar_" + r)).replace("{n}", String(n)) + (foils[item.id] ? " " + t("cas_foil") + "." : "");
            return `<button type="button" class="tcg-card is-face is-mini rarity-${r}${foils[item.id] ? " is-foil" : ""}" data-goto="${escapeHtml(item.id)}" aria-label="${escapeHtml(label)}">
              <span class="tcg-art" aria-hidden="true">${cardArt(item)}</span>
              <span class="tcg-year" aria-hidden="true">${foils[item.id] ? "✨ " : ""}${escapeHtml(item.year)}${n > 1 ? " ×" + n : ""}</span>
              <span class="tcg-name" aria-hidden="true">${escapeHtml(title)}</span>
            </button>`;
        }
        const label = t("cas_album_empty").replace("{year}", item.year).replace("{rar}", t("rar_" + r));
        const price = BUY_PRICE[r];
        const buyLabel = label + " " + t("cas_buy_label").replace("{p}", String(price));
        return `<button type="button" class="tcg-card is-mini is-empty rarity-${r}" data-buy="${escapeHtml(item.id)}" aria-label="${escapeHtml(buyLabel)}"><span class="tcg-emoji" aria-hidden="true">❔</span><span class="tcg-year" aria-hidden="true">${escapeHtml(item.year)}</span><span class="tcg-price" aria-hidden="true">🪙 ${price}</span></button>`;
    }).join("");
}

function boosterName(b) { return b.id === "mix" ? t("bst_mix") : b.id === "free" ? t("bst_free") : roomLabel(b.room); }

function boosterTileHtml(b) {
    const sel = b.id === casinoBooster;
    const sub = b.free ? t("bst_free_stock").replace("{n}", String(getFree().n)).replace("{m}", String(FREE_MAX)) : t("bst_cost").replace("{c}", String(b.cost));
    return `<button type="button" class="booster booster-${b.id}${sel ? " is-selected" : ""}" data-booster="${b.id}" aria-pressed="${sel}">
      <span class="booster-crest" aria-hidden="true">${b.icon}</span>
      <span class="booster-name">${escapeHtml(boosterName(b))}</span>
      <span class="booster-sub">${escapeHtml(sub)}</span>
    </button>`;
}

function detailPanelHtml(b, advice, donePack) {
    const st = packStats(b, advice.weak);
    const odds = st.tier;
    const pity = getPity();
    const free = getFree();
    const cost = boosterCost(b);
    const tokens = getTokens();
    const rows = [1, 2, 3].map((i) => `<li class="odds-row rarity-${TIERS[i]}"><span class="odds-name">${escapeHtml(t("rar_" + TIERS[i]))}</span><span class="odds-bar" aria-hidden="true"><i style="width:${clamp(odds[i], 1, 100).toFixed(1)}%"></i></span><span class="odds-val">${pctText(odds[i])} %</span></li>`).join("");
    const pityBox = (key, label) => {
        const left = PITY_LIMITS[key] - pity[key];
        return `<div class="pity-box"><strong>${left <= 0 ? "★" : left}</strong><span>${escapeHtml(t(label))}</span></div>`;
    };
    const desc = b.free ? t("bst_desc_free") : b.room ? t("bst_desc_room").replace("{r}", roomLabel(b.room)) : t("bst_desc_mix");
    const canOpen = b.free ? free.n >= 1 && tokens >= cost : tokens >= cost;
    const openLabel = b.free ? t("cas_open_free") : t("cas_open").replace("{c}", String(cost));
    const betBtns = ROOMS.map((room) => {
        const g = betGain(st.room[room]);
        const label = g > 0 ? t("cas_bet_on").replace("{r}", roomLabel(room)).replace("{g}", String(g)) : t("cas_bet_closed").replace("{r}", roomLabel(room));
        return `<button type="button" class="btn btn-chip${casinoBet === room ? " is-active" : ""}" data-bet="${room}" aria-pressed="${casinoBet === room}"${g < 1 ? ' aria-disabled="true"' : ""}>${escapeHtml(label)}</button>`;
    }).join("");
    const viewed = getViewedExhibits();
    const reco = MUSEUM_EXHIBITS.find((e) => e.room === advice.weak && !viewed.includes(e.id));
    const prof = getProfile();
    const profile = t("cas_profile").replace("{c}", String(Math.round(credulity(prof) * 100))).replace("{f}", String(prof.follows)).replace("{b}", String(prof.bets)).replace("{p}", String(Math.round(advice.bluffP * 100)));
    const freeLine = b.free ? `<p class="casino-small">${escapeHtml(free.n >= FREE_MAX ? t("cas_free_full") : t("cas_free_next"))} ${free.n >= FREE_MAX ? "" : `<strong id="free-timer">${fmtTime(free.next)}</strong>`}</p>` : "";
    const view = adviceView(advice, b);
    return `<aside class="booster-detail" aria-label="${escapeHtml(boosterName(b))}">
      <h3>${b.icon} ${escapeHtml(boosterName(b))}</h3>
      <p class="casino-small">${escapeHtml(desc)} ${escapeHtml(t("cas_per_pack").replace("{n}", String(PACK_SIZE)))}</p>
      <h4>${escapeHtml(t("cas_odds_title"))}</h4>
      <ul class="odds-list">${rows}</ul>
      <p class="casino-small">${escapeHtml(t("cas_odds_note").replace("{p}", String(Math.round(FOIL_CHANCE * 100))))}</p>
      <div class="pity-grid">${pityBox("rare", "cas_pity_rare")}${pityBox("epic", "cas_pity_epic")}${pityBox("legendary", "cas_pity_leg")}${pityBox("foil", "cas_pity_foil")}</div>
      <p class="croupier-bubble"><strong>${escapeHtml(t("cas_croupier"))}</strong> ${escapeHtml(view.said ? t("cas_advice").replace("{r}", roomLabel(view.said)) : t("cas_advice_none"))}</p>
      <div class="room-filters" role="group" aria-label="${escapeHtml(t("cas_bet_group"))}">
        <button type="button" class="btn btn-chip${casinoBet === null ? " is-active" : ""}" data-bet="" aria-pressed="${casinoBet === null}">${escapeHtml(t("cas_bet_none"))}</button>
        ${betBtns}
      </div>
      <p class="casino-small">${escapeHtml(t("cas_bet_group"))}</p>
      <button type="button" id="btn-cas-open" class="btn btn-primary btn-open"${canOpen ? "" : ' aria-disabled="true"'}>${escapeHtml(openLabel)}</button>
      ${freeLine}
      ${reco ? `<p class="quiz-fact">${escapeHtml(t("cas_reco").replace("{r}", roomLabel(advice.weak)).replace("{title}", exTitle(reco)))} <button type="button" class="link-btn" data-goto="${escapeHtml(reco.id)}">${escapeHtml(t("cas_reco_go"))}</button></p>` : ""}
      <details class="croupier-explain">
        <summary>${escapeHtml(t("cas_how_title"))}</summary>
        <ol>${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<li>${escapeHtml(t("cas_how_" + i))}</li>`).join("")}</ol>
        <p class="casino-small">${escapeHtml(profile)}</p>
      </details>
    </aside>`;
}

function renderCasino(focusSel = null) {
    const mount = $("casino-mount");
    if (!mount) return;
    const busy = packBusy();
    const donePack = Boolean(casinoPack) && !busy;
    if (!casinoAdvice && !busy) newAdvice();
    const advice = casinoAdvice || (casinoPack && casinoPack.advice);

    const tokens = getTokens();
    const total = MUSEUM_EXHIBITS.length;
    const owned = ownedCount();
    lastFreeN = getFree().n;

    let packHtml = "";
    if (casinoPack && casinoPack.tearing) {
        packHtml = `<div class="pack-zone"><div class="booster-tear" aria-hidden="true"><span>${casinoPack.booster.icon}</span></div><p class="casino-small" role="status">${escapeHtml(t("cas_tear"))}</p></div>`;
    } else if (casinoPack) {
        packHtml = `<div class="pack-zone"><p class="quiz-question">${escapeHtml(t("cas_pack_title"))}</p>
          <div class="pack-row">${casinoPack.cards.map((c, i) => tcgCardHtml(c, casinoPack.flipped.has(i), i)).join("")}</div>
          ${busy ? `<div><button type="button" id="btn-cas-reveal" class="btn btn-secondary">${escapeHtml(t("cas_reveal_all"))}</button></div>` : ""}
          ${donePack && casinoPack.jackpot ? `<p class="jackpot" aria-hidden="true">7️⃣7️⃣7️⃣</p>` : ""}
          ${donePack ? `<p class="quiz-fact">${escapeHtml(casinoPack.msg)}</p>${whyHtml()}` : ""}
        </div>`;
    }

    const rarSummary = TIERS.map((tr) => {
        const all = MUSEUM_EXHIBITS.filter((e) => rarityOf(e.id) === tr);
        const c = getCollection();
        return `${t("rar_" + tr)} ${all.filter((e) => c[e.id] > 0).length}/${all.length}`;
    }).join(" · ");

    const roomSummary = t("cas_rooms") + " " + roomProgress().map((r) => `${roomLabel(r.room)} ${r.own}/${r.total}${r.total && r.own === r.total ? " ✓" : ""}`).join(" · ") + " — " + t("cas_set_hint").replace("{n}", String(SET_REWARD));
    const pend = buyPending ? exhibitById(buyPending) : null;
    const buyBar = pend ? `<div class="croupier-bubble" role="group" aria-label="${escapeHtml(t("cas_buy_confirm").replace("{title}", exTitle(pend)).replace("{rar}", t("rar_" + rarityOf(pend.id))).replace("{p}", String(BUY_PRICE[rarityOf(pend.id)])))}"><span>${escapeHtml(t("cas_buy_confirm").replace("{title}", exTitle(pend)).replace("{rar}", t("rar_" + rarityOf(pend.id))).replace("{p}", String(BUY_PRICE[rarityOf(pend.id)])))}</span> <button type="button" id="btn-buy-yes" class="btn btn-primary">${escapeHtml(t("cas_buy_yes"))}</button> <button type="button" id="btn-buy-no" class="btn btn-secondary">${escapeHtml(t("cas_buy_no"))}</button></div>` : "";
    const shop = !busy && advice ? `
      <h3 class="casino-album-title">${escapeHtml(t("bst_group"))}</h3>
      <div class="casino-shop">
        <div class="booster-grid" role="group" aria-label="${escapeHtml(t("bst_group"))}">${BOOSTERS.map(boosterTileHtml).join("")}</div>
        ${detailPanelHtml(selectedBooster(), advice, donePack)}
      </div>` : "";

    mount.innerHTML = `
    <div class="quiz-box casino-box">
      <p>${escapeHtml(t("cas_intro"))}</p>
      <div class="quiz-meta">
        <span>🪙 ${escapeHtml(t("cas_tokens"))} : ${tokens}</span>
        <span>📚 ${escapeHtml(t("cas_album"))} : ${owned} / ${total}</span>
      </div>
      ${owned === total ? `<p class="quiz-rank">${escapeHtml(t("cas_complete"))}</p>` : ""}
      ${packHtml}
      ${shop}
      <p class="quiz-feedback" role="status">${busy ? "" : escapeHtml(casinoMsg)}</p>
      ${wheelHtml()}
      <div class="casino-tools">
        <button type="button" id="btn-cas-sound" class="btn btn-chip" aria-pressed="${soundOn}">${escapeHtml(t(soundOn ? "cas_sound_on" : "cas_sound_off"))}</button>
        ${demoUsed() ? "" : `<button type="button" id="btn-cas-demo" class="btn btn-chip">${escapeHtml(t("demo_btn").replace("{n}", String(DEMO_TOKENS)))}</button>`}
      </div>
      <h3 class="casino-album-title">${escapeHtml(t("cas_album_title"))}</h3>
      <p class="casino-small">${escapeHtml(rarSummary)}</p>
      <p class="casino-small">${escapeHtml(roomSummary)}</p>
      <p class="casino-small">${escapeHtml(t("cas_market"))}</p>
      ${buyBar}
      <div class="album-grid">${albumHtml()}</div>
      ${duelHtml()}
    </div>`;

    mount.querySelectorAll("[data-flip]").forEach((b) => b.addEventListener("click", () => flipCard(Number(b.getAttribute("data-flip")))));
    mount.querySelectorAll("[data-buy]").forEach((b) => b.addEventListener("click", () => {
        buyPending = b.getAttribute("data-buy");
        renderCasino("#btn-buy-yes");
    }));
    $("btn-buy-yes")?.addEventListener("click", () => buyCard(buyPending));
    $("btn-buy-no")?.addEventListener("click", () => { buyPending = null; renderCasino(); });
    mount.querySelectorAll("[data-duel]").forEach((b) => b.addEventListener("click", () => answerDuel(b.getAttribute("data-duel"))));
    $("btn-duel-next")?.addEventListener("click", () => { newDuel(); renderCasino('[data-duel="before"]'); });
    mount.querySelectorAll("[data-bet]").forEach((b) => b.addEventListener("click", () => {
        if (b.getAttribute("aria-disabled") === "true") { say(b.textContent); return; }
        casinoBet = b.getAttribute("data-bet") || null;
        renderCasino(`[data-bet="${casinoBet || ""}"]`);
    }));
    mount.querySelectorAll("[data-booster]").forEach((b) => b.addEventListener("click", () => {
        casinoBooster = b.getAttribute("data-booster");
        renderCasino(`[data-booster="${casinoBooster}"]`);
    }));
    mount.querySelectorAll("[data-goto]").forEach((b) => b.addEventListener("click", () => jumpToExhibit(b.getAttribute("data-goto"))));
    $("btn-cas-open")?.addEventListener("click", openPack);
    $("btn-cas-reveal")?.addEventListener("click", revealAll);
    $("btn-cas-spin")?.addEventListener("click", spinWheel);
    $("btn-cas-demo")?.addEventListener("click", quickStart);
    $("btn-cas-sound")?.addEventListener("click", () => {
        soundOn = !soundOn;
        beep([440]);
        renderCasino("#btn-cas-sound");
    });
    if (!reduceMotion()) { /* effet holographique : la brillance suit le pointeur */
        mount.querySelectorAll(".tcg-card.is-face:not(.is-mini)").forEach((c) => {
            c.addEventListener("pointermove", (e) => {
                const r = c.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width;
                const y = (e.clientY - r.top) / r.height;
                c.style.setProperty("--mx", (x * 100).toFixed(0) + "%");
                c.style.setProperty("--my", (y * 100).toFixed(0) + "%");
                c.style.setProperty("--rx", ((0.5 - y) * 10).toFixed(1) + "deg");
                c.style.setProperty("--ry", ((x - 0.5) * 12).toFixed(1) + "deg");
            });
            c.addEventListener("pointerleave", () => { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); });
        });
    }
    const rotor = $("wheel-rotor");
    if (rotor) {
        if (wheelAnim) { /* part de l'ancien angle puis tourne jusqu'au segment gagnant */
            rotor.style.transform = `rotate(${wheelAnim.from}deg)`;
            void rotor.getBoundingClientRect();
            rotor.style.transition = "transform 3.2s cubic-bezier(.12,.7,.1,1)";
            rotor.style.transform = `rotate(${wheelAnim.to}deg)`;
            wheelAnim = null;
        } else {
            rotor.style.transform = `rotate(${wheelAngle}deg)`;
        }
    }
    if (!busy) refreshCardFrames(); /* pas pendant l'ouverture d'un paquet : on ne dévoile pas une carte dorée avant son retournement */
    ensureFreeTimer();
    if (focusSel) mount.querySelector(focusSel)?.focus();
}

function ensureFreeTimer() {
    if (freeTimer) return;
    freeTimer = setInterval(() => {
        if (!casinoOpen()) { clearInterval(freeTimer); freeTimer = null; return; }
        const f = getFree();
        const el = $("free-timer");
        if (el) el.textContent = fmtTime(f.next);
        const mount = $("casino-mount");
        if (f.n !== lastFreeN && !packBusy() && !wheelSpinning && !(mount && mount.contains(document.activeElement))) renderCasino();
    }, 1000);
}

/* Easter egg : taper 7-7-7 hors d'un champ de saisie (une seule fois par appareil si préférences acceptées) */
function initEasterEgg() {
    document.addEventListener("keydown", (e) => {
        if (!$("token-counter") || !e.key || e.key.length !== 1) return;
        if (e.target && e.target.closest && e.target.closest("input, textarea, select")) return;
        eggBuffer = (eggBuffer + e.key).slice(-3);
        if (eggBuffer !== "777") return;
        eggBuffer = "";
        if (store.get(KEYS.egg) === "1") {
            notify(t("egg_again"));
            return;
        }
        store.set(KEYS.egg, "1");
        addTokens(7);
        beep([523, 659, 784]);
        notify(t("egg_777"));
        if (casinoOpen()) renderCasino();
    });
}

/* ===== Passeport commun, annonces ===== */
function say(msg) {
    const live = $("live-region");
    if (!live) return;
    live.textContent = "";
    setTimeout(() => { live.textContent = msg; }, 60);
}

function notify(msg) {
    say(msg);
    const toast = $("event-toast");
    if (toast) {
        toast.textContent = msg;
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toast.hidden = true; }, 5000);
    }
}

function updatePassport() {
    const strip = $("passport-strip");
    if (!strip) return;
    const names = ["quiz", "memory", "hunt"];
    const n = names.filter((k) => passport[k]).length;
    strip.setAttribute("role", "img");
    strip.setAttribute("aria-label", t("passport_n").replace("{n}", String(n)));
    strip.textContent = "🛂 " + t("passport_label") + " : " + names.map((k) => t("gs_" + k) + " " + (passport[k] ? "🎫" : "⚪")).join(" · ");
}

function earnStamp(name) {
    if (passport[name]) return;
    passport[name] = true;
    updatePassport();
    addTokens(STAMP_REWARD);
    if (passport.quiz && passport.memory && passport.hunt) notify(t("passport_full"));
}

function huntActive() {
    return currentGame === "hunt" && huntStarted && huntIndex < HUNT_TARGETS.length;
}

function setGame(name) {
    currentGame = name;
    renderExhibits(); /* les boutons de la chasse n'apparaissent que pendant la chasse */
    renderFamily();
}

function renderFamily(moveFocus = false) {
    document.querySelectorAll("[data-game]").forEach((b) => {
        const on = b.getAttribute("data-game") === currentGame;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
    });
    updatePassport();
    if (currentGame === "memory") renderMemory();
    else if (currentGame === "hunt") renderHunt();
    else renderFamilyQuiz(moveFocus);
}

/* ===== Memory bilingue FR/EN ===== */
function memNew() {
    const cards = MEMORY_PAIRS.flatMap(([fr, en], p) => [{ p, label: fr, lang: "fr" }, { p, label: en, lang: "en" }]);
    memCards = shuffle(cards.slice()) || cards;
    memFlipped = [];
    memMatched = new Set();
    memMoves = 0;
    memLock = false;
    memMsg = "";
}

function renderMemory(focusIdx = null) {
    const mount = $("minigame-mount");
    if (!mount) return;
    if (!memCards.length) memNew();

    const act = document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute("data-mem") : null;
    const total = MEMORY_PAIRS.length;
    const won = memMatched.size === total;

    const cards = memCards.map((c, i) => {
        const matched = memMatched.has(c.p);
        const up = matched || memFlipped.includes(i);
        const label = up
            ? t("mem_card_up").replace("{n}", String(i + 1)).replace("{w}", c.label).replace("{l}", t(c.lang === "fr" ? "lang_fr" : "lang_en"))
            : t("mem_card_down").replace("{n}", String(i + 1));
        const face = up
            ? `<span aria-hidden="true">${c.lang === "fr" ? "🇫🇷" : "🇬🇧"}</span><span lang="${c.lang}">${escapeHtml(c.label)}</span>`
            : `<span aria-hidden="true">❔</span>`;
        return `<button type="button" class="memory-card${up ? " is-up" : ""}${matched ? " is-matched" : ""}" data-mem="${i}"${matched ? ' aria-disabled="true"' : ""} aria-label="${escapeHtml(label)}">${face}</button>`;
    }).join("");

    mount.innerHTML = `
    <div class="quiz-box">
      <p>${escapeHtml(t("mem_intro"))}</p>
      <div class="quiz-meta">
        <span>${escapeHtml(t("mem_pairs").replace("{n}", String(memMatched.size)).replace("{t}", String(total)))}</span>
        <span>${escapeHtml(t("mem_moves").replace("{n}", String(memMoves)))}</span>
      </div>
      <div class="memory-grid">${cards}</div>
      <p class="quiz-feedback">${escapeHtml(memMsg)}</p>
      ${won ? `<div><button type="button" id="btn-mem-replay" class="btn btn-primary">${escapeHtml(t("mem_replay"))}</button></div>` : ""}
    </div>`;

    mount.querySelectorAll("[data-mem]").forEach((btn) => {
        btn.addEventListener("click", () => memClick(Number(btn.getAttribute("data-mem"))));
    });
    $("btn-mem-replay")?.addEventListener("click", () => {
        memNew();
        renderMemory();
        mount.querySelector("[data-mem]")?.focus();
    });

    const idx = focusIdx !== null ? focusIdx : act;
    if (idx !== null && idx !== undefined) mount.querySelector(`[data-mem="${idx}"]`)?.focus();
}

function memClick(i) {
    const card = memCards[i];
    if (!card || memLock || memFlipped.includes(i) || memMatched.has(card.p)) return;
    memFlipped.push(i);
    if (memFlipped.length < 2) {
        renderMemory(i);
        return;
    }

    memMoves += 1;
    const [a, b] = memFlipped;
    if (memCards[a].p === memCards[b].p) {
        const fr = memCards[a].lang === "fr" ? memCards[a] : memCards[b];
        const en = memCards[a].lang === "fr" ? memCards[b] : memCards[a];
        memMatched.add(card.p);
        memFlipped = [];
        memMsg = t("mem_match").replace("{a}", fr.label).replace("{b}", en.label);
        if (memMatched.size === MEMORY_PAIRS.length) {
            memMsg = t("mem_win").replace("{n}", String(memMoves));
            earnStamp("memory");
        }
        say(memMsg);
        renderMemory(i);
        return;
    }

    memLock = true;
    memMsg = t("mem_nomatch");
    say(memMsg);
    renderMemory(i);
    setTimeout(() => {
        memFlipped = [];
        memLock = false;
        if (currentGame === "memory") renderMemory();
    }, 1100);
}

/* ===== Chasse au trésor dans la frise ===== */
function renderHunt() {
    const mount = $("minigame-mount");
    if (!mount) return;
    const total = HUNT_TARGETS.length;
    let body;

    if (!huntStarted) {
        body = `<p>${escapeHtml(t("hunt_intro"))}</p>
      <div><button type="button" id="btn-hunt-start" class="btn btn-primary">${escapeHtml(t("hunt_start"))}</button></div>`;
    } else if (huntIndex >= total) {
        body = `<p class="quiz-rank">${escapeHtml(t("hunt_win"))}</p>
      <div><button type="button" id="btn-hunt-replay" class="btn btn-primary">${escapeHtml(t("hunt_replay"))}</button></div>`;
    } else {
        const target = HUNT_TARGETS[huntIndex];
        const exhibit = MUSEUM_EXHIBITS.find((e) => e.id === target.id);
        const clue = currentLang === "en" ? target.clue_en : target.clue_fr;
        body = `<div class="quiz-meta"><span>${escapeHtml(t("hunt_clue").replace("{n}", String(huntIndex + 1)).replace("{t}", String(total)))}</span></div>
      <p class="quiz-question">${escapeHtml(clue)}</p>
      ${huntHint
        ? `<p class="quiz-fact">${escapeHtml(t("hunt_hint").replace("{y}", exhibit ? exhibit.year : ""))}</p>`
        : `<div><button type="button" id="btn-hunt-hint" class="btn btn-secondary">${escapeHtml(t("hunt_hint_btn"))}</button></div>`}
      <p>${escapeHtml(t("hunt_go"))}</p>`;
    }

    mount.innerHTML = `<div class="quiz-box">${body}<p class="quiz-feedback">${escapeHtml(huntMsg)}</p></div>`;

    $("btn-hunt-start")?.addEventListener("click", () => {
        huntStarted = true;
        huntIndex = 0;
        huntHint = false;
        huntMsg = "";
        renderExhibits();
        renderHunt();
        mount.querySelector(".quiz-question")?.setAttribute("tabindex", "-1");
        mount.querySelector(".quiz-question")?.focus();
    });
    $("btn-hunt-hint")?.addEventListener("click", () => {
        huntHint = true;
        renderHunt();
    });
    $("btn-hunt-replay")?.addEventListener("click", () => {
        huntIndex = 0;
        huntHint = false;
        huntMsg = "";
        renderExhibits();
        renderHunt();
    });
}

function huntGuess(id) {
    if (!huntActive()) return;
    const target = HUNT_TARGETS[huntIndex];
    if (id === target.id) {
        const exhibit = MUSEUM_EXHIBITS.find((e) => e.id === id);
        const title = exhibit ? (currentLang === "en" ? exhibit.title_en : exhibit.title_fr) : "";
        huntIndex += 1;
        huntHint = false;
        if (huntIndex >= HUNT_TARGETS.length) {
            huntMsg = t("hunt_win");
            earnStamp("hunt");
        } else {
            huntMsg = t("hunt_ok").replace("{title}", title);
        }
    } else {
        huntMsg = t("hunt_ko");
    }
    notify(huntMsg);
    renderExhibits();
    renderHunt();
    $("salles-musee")?.querySelector(`[data-hunt-guess="${id}"]`)?.focus();
}

function inspectLabel(id, isOpen) {
    if (isOpen) return t("inspect_hide");
    return getViewedExhibits().includes(id) ? t("inspect_seen") : t("inspect_open");
}

/* Badge Réel / Prévu / Imaginé : texte + icône, jamais la couleur seule */
function statusBadge(item) {
    return `<span class="status-badge status-${item.status}" title="${escapeHtml(t("status_" + item.status + "_long"))}">${escapeHtml(t("status_" + item.status))}</span>`;
}

function sourceLine(item) {
    if (!item.src) return "";
    const text = `${t("source_label")} : ${item.src}`;
    return `<p class="exhibit-source">${escapeHtml(text)}</p>`;
}

function todayMarkerHtml() {
    return `<div class="today-marker" id="today-marker" data-id="today" role="separator" tabindex="-1" aria-label="${escapeHtml(t("today_title"))}">
          <strong>${escapeHtml(t("today_title"))}</strong>
          <span>${escapeHtml(t("today_desc"))}</span>
        </div>`;
}

function renderExhibits() {
    const container = $("salles-musee");
    if (!container) return 0;

    const filtered = MUSEUM_EXHIBITS.filter((item) =>
        (currentRoom === "all" || item.room === currentRoom) && (currentStatus === "all" || item.status === currentStatus));

    const casinoPanel = $("casino-panel");
    if (casinoPanel && container.contains(casinoPanel)) {
        document.querySelector(".museum-section")?.before(casinoPanel); /* mis à l'abri avant de redessiner la frise */
    }

    const shuttle = $("tunnel-panel");
    if (shuttle && container.contains(shuttle)) {
        document.querySelector(".museum-section")?.before(shuttle); /* mis à l'abri avant de redessiner la frise */
    }

    const parts = filtered
        .map((item) => {
            const title = currentLang === "en" ? item.title_en : item.title_fr;
            const desc = currentLang === "en" ? item.desc_en : item.desc_fr;
            const detail = currentLang === "en" ? item.detail_en : item.detail_fr;
            const roomLabel = currentLang === "en" ? item.room_en : item.room_fr;
            const isOpen = openExhibits.has(item.id);
            const guessBtn = huntActive()
                ? `<button type="button" class="btn btn-primary" data-hunt-guess="${escapeHtml(item.id)}">${escapeHtml(t("hunt_guess"))}</button>`
                : "";
            const boardBtn = item.isDuoDiscovery
                ? `<button type="button" class="btn btn-primary" data-board="1">${escapeHtml(t("board_chrono"))}</button>`
                : "";
            const gamesBtn = item.isDuoDiscovery
                ? `<button type="button" class="btn btn-secondary" data-games-open="1">${escapeHtml(t("games_open"))}</button>`
                : "";
            const duoBadge = item.isDuoDiscovery
                ? `<span class="duo-tag">${escapeHtml(t("duo_badge"))}</span>`
                : "";

            return `
        <article class="timeline-step ${item.isDuoDiscovery ? "is-duo-discovery" : ""}${getCollection()[item.id] > 0 ? " has-card" : ""}${getFoils()[item.id] ? " has-foil" : ""}" data-id="${escapeHtml(item.id)}">
          ${item.isDuoDiscovery
        ? `<button type="button" class="timeline-media timeline-media-btn" data-board="1" aria-label="${escapeHtml(t("board_chrono"))}" title="${escapeHtml(t("board_chrono"))}"><img src="${escapeHtml(item.img)}" alt="" loading="lazy" /></button>`
        : item.img
            ? `<div class="timeline-media"><img src="${escapeHtml(item.img)}" alt="${escapeHtml(title)}" loading="lazy" /></div>`
            : `<div class="timeline-media timeline-media-emoji" role="img" aria-label="${escapeHtml(title)}"><span aria-hidden="true">${cardEmoji(item.id)}</span></div>`}
          <div class="timeline-body">
            <div class="exhibit-meta-row">
              <span class="exhibit-year">${escapeHtml(item.year)}</span>
              <span class="exhibit-room">${escapeHtml(roomLabel)}</span>
            </div>
            <div class="tag-row">${duoBadge}</div>
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(desc)}</p>
            <p class="exhibit-details" id="detail-${escapeHtml(item.id)}"${isOpen ? "" : " hidden"}>${escapeHtml(detail)}</p>
            ${sourceLine(item)}
            <p class="card-state">${escapeHtml(cardStateText(item.id))}</p>
            <div class="timeline-actions">
              <button type="button" class="btn btn-secondary btn-inspect" data-inspect="${escapeHtml(item.id)}" aria-expanded="${isOpen}" aria-controls="detail-${escapeHtml(item.id)}">${escapeHtml(inspectLabel(item.id, isOpen))}</button>
              ${guessBtn}
              ${boardBtn}
              ${gamesBtn}
            </div>
          </div>
        </article>`;
        });
    const todayAt = filtered.findIndex((it) => it.t >= TODAY_T); /* repère « Vous êtes ici » à la date du jour */
    parts.splice(todayAt === -1 ? parts.length : todayAt, 0, todayMarkerHtml());
    container.innerHTML = parts.join("");
    container.insertAdjacentHTML("beforeend", casinoCardHtml()); /* toujours visible, quelle que soit la salle filtrée */
    container.insertAdjacentHTML("beforeend", decathlonCardHtml()); /* défi Decathlon : renvoie vers produit.php */

    const duoCard = container.querySelector('[data-id="exp-2046-duo"]');
    if (shuttle && duoCard) duoCard.after(shuttle); /* si la salle est filtrée, le panneau reste au-dessus de la frise */

    const casinoCard = container.querySelector('[data-id="casino"]');
    if (casinoPanel && casinoCard) casinoCard.after(casinoPanel);

    container.querySelectorAll("[data-casino-open]").forEach((btn) => {
        btn.addEventListener("click", openCasino);
    });

    container.querySelectorAll("[data-hunt-guess]").forEach((btn) => {
        btn.addEventListener("click", () => huntGuess(btn.getAttribute("data-hunt-guess")));
    });

    container.querySelectorAll("[data-games-open]").forEach((btn) => {
        btn.addEventListener("click", () => openFamilyGames());
    });

    container.querySelectorAll("[data-board]").forEach((btn) => {
        btn.addEventListener("click", boardChronoRail);
    });

    container.querySelectorAll("[data-inspect]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const id = btn.getAttribute("data-inspect");
            const detailEl = document.getElementById("detail-" + id);
            if (!detailEl) return;
            const willOpen = detailEl.hidden;
            detailEl.hidden = !willOpen;
            if (willOpen) {
                openExhibits.add(id);
                markExhibitViewed(id);
            } else {
                openExhibits.delete(id);
            }
            btn.setAttribute("aria-expanded", String(willOpen));
            btn.textContent = inspectLabel(id, willOpen);
        });
    });

    return filtered.length;
}


/* Fiche « événement » du casino : elle ouvre le panneau du casino, comme la fiche 2046 ouvre la navette */
function casinoCardHtml() {
    const label = t("casino_enter");
    return `
        <article class="timeline-step is-casino" data-id="casino">
          <button type="button" class="timeline-media timeline-media-btn" data-casino-open="1" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"><img src="assets/img/bonus.png" alt="" loading="lazy" /></button>
          <div class="timeline-body">
            <div class="exhibit-meta-row">
              <span class="exhibit-year">${escapeHtml(t("casino_tag"))}</span>
              <span class="exhibit-room">${escapeHtml(t("casino_room"))}</span>
            </div>
            <span class="duo-tag">${escapeHtml(t("casino_badge"))}</span>
            <h3>${escapeHtml(t("casino_card_title"))}</h3>
            <p>${escapeHtml(t("casino_card_desc"))}</p>
            <div class="timeline-actions">
              <button type="button" class="btn btn-primary" data-casino-open="1">${escapeHtml(label)}</button>
            </div>
          </div>
        </article>`;
}

/* Fiche « événement » du défi Decathlon : elle renvoie vers la salle Sport (produit.php) */
function decathlonCardHtml() {
    const label = t("deca_enter");
    return `
        <article class="timeline-step is-decathlon" data-id="decathlon">
          <a class="timeline-media timeline-media-btn" href="produit.php" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"><img src="assets/img/decathlon.png" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'🚴',className:'tcg-emoji'}))" /></a>
          <div class="timeline-body">
            <div class="exhibit-meta-row">
              <span class="exhibit-year">${escapeHtml(t("deca_tag"))}</span>
              <span class="exhibit-room">${escapeHtml(t("deca_room"))}</span>
            </div>
            <span class="duo-tag">${escapeHtml(t("deca_badge"))}</span>
            <h3>${escapeHtml(t("deca_card_title"))}</h3>
            <p>${escapeHtml(t("deca_card_desc"))}</p>
            <div class="timeline-actions">
              <a class="btn btn-primary" href="produit.php">${escapeHtml(label)}</a>
            </div>
          </div>
        </article>`;
}

function openCasino() {
    const panel = $("casino-panel");
    if (!panel) return;
    panel.hidden = false;
    renderCasino();
    panel.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
    const heading = $("casino-heading");
    if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
    }
}

function closeCasino() {
    const panel = $("casino-panel");
    if (panel) panel.hidden = true;
    document.querySelector("button.btn[data-casino-open]")?.focus();
}

function casinoOpen() {
    const panel = $("casino-panel");
    return Boolean(panel) && !panel.hidden;
}

function syncStatusButtons() {
    document.querySelectorAll("[data-status]").forEach((b) => {
        const on = b.getAttribute("data-status") === currentStatus;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
    });
}

function setStatus(status) {
    currentStatus = status === "all" || STATUSES.includes(status) ? status : "all";
    syncStatusButtons();
    const count = renderExhibits();
    const live = $("room-status");
    if (live) live.textContent = t("rooms_count").replace("{n}", String(count));
}

function jumpToToday() {
    const el = $("today-marker");
    if (!el) return;
    el.classList.add("is-highlighted");
    el.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
    el.focus({ preventScroll: true });
    setTimeout(() => el.classList.remove("is-highlighted"), 1800);
}

function setRoom(room) {
    currentRoom = room || "all";
    document.querySelectorAll("[data-room]").forEach((b) => {
        const on = b.getAttribute("data-room") === currentRoom;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
    });
    const count = renderExhibits();
    const status = $("room-status");
    if (status) status.textContent = t("rooms_count").replace("{n}", String(count));
}

/* Depuis la fiche 2046 : ouvre la navette et lance la traversée (sans la relancer si elle est déjà en cours) */
function boardChronoRail() {
    const panel = $("tunnel-panel");
    if (!panel) return;
    panel.hidden = false;
    panel.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
    const heading = $("tunnel-heading");
    if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
    }
    if (!crossingTimer) startCrossing();
}

/* Ouvre seulement le menu et les jeux de la pause en famille, sans lancer la traversée */
function openFamilyGames() {
    const panel = $("tunnel-panel");
    if (!panel) return;
    panel.hidden = false;
    runEvent("family_open");
    const zone = $("family-zone");
    (zone || panel).scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
    document.querySelector("[data-game].is-active")?.focus({ preventScroll: true });
}

function jumpToDuoDiscovery() {
    jumpToExhibit("exp-2046-duo");
}

function jumpToExhibit(id) {
    const item = exhibitById(id);
    if (!item) return;
    const hidden = (currentRoom !== "all" && currentRoom !== item.room) || (currentStatus !== "all" && currentStatus !== item.status);
    if (hidden) {
        currentStatus = "all";
        syncStatusButtons();
        setRoom("all");
    }
    const target = document.querySelector(`[data-id="${id}"]`);
    if (!target) return;
    target.classList.add("is-highlighted");
    target.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    setTimeout(() => target.classList.remove("is-highlighted"), 1800);
}

/* ===== Chargement « café » (composant litha-coffee-loader) ===== */
function initLoader() {
    const lib = window.LithaCoffeeLoader;
    if (!lib || !document.body.hasAttribute("data-coffee-loader")) return;

    const MIN_MS = 1400;
    const started = performance.now();
    const loader = new lib.CoffeeLoader({
        drink: "espresso",
        locale: currentLang,
        readyDelay: 800,
        colors: { card: "#006638", machine: "#fef6ec", machineDark: "#cfbfa5", accent: "#fef6ec" }
    });
    loader.start();

    /* Progression réelle : images déjà présentes dans la page + événement "load" */
    const imgs = Array.from(document.images);
    let loaded = imgs.filter((i) => i.complete).length;
    let finished = false;
    const finish = () => {
        if (finished) return;
        finished = true;
        const wait = Math.max(0, MIN_MS - (performance.now() - started));
        setTimeout(() => loader.complete(), wait);
    };
    const step = () => {
        loaded += 1;
        if (!finished && imgs.length) loader.setProgress(Math.min(95, (loaded / imgs.length) * 100));
    };
    imgs.filter((i) => !i.complete).forEach((i) => {
        i.addEventListener("load", step, { once: true });
        i.addEventListener("error", step, { once: true });
    });
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    setTimeout(finish, 4000);
}

/* ===== Préférences (RGPD) ===== */
function initRgpd() {
    const banner = $("rgpd-banner");
    if (banner) {
        const choice = readChoice();
        banner.hidden = choice === "accepted" || choice === "refused";

        $("rgpd-accept")?.addEventListener("click", (e) => {
            e.preventDefault();
            setConsent(true);
            banner.hidden = true;
        });
        $("rgpd-refuse")?.addEventListener("click", (e) => {
            e.preventDefault();
            setConsent(false);
            banner.hidden = true;
        });
        $("btn-open-rgpd")?.addEventListener("click", (e) => {
            e.preventDefault();
            banner.hidden = false;
            $("rgpd-accept")?.focus();
        });
    }

    $("btn-clear-local")?.addEventListener("click", async () => {
        await clearLocalData();
        const status = $("clear-status");
        if (status) status.textContent = t("cleared");
    });
}

/* ===== Événements UI ===== */
function initEvents() {
    $("btn-lang")?.addEventListener("click", () => {
        applyLanguage(currentLang === "fr" ? "en" : "fr");
    });

    $("btn-theme")?.addEventListener("click", () => {
        userTheme = effectiveTheme() === "dark" ? "light" : "dark";
        tunnelDark = false;
        store.set(KEYS.theme, userTheme);
        renderTheme();
    });

    $("btn-font")?.addEventListener("click", () => {
        applyFontSize(!document.documentElement.classList.contains("large-font"));
    });

    $("btn-restore-net")?.addEventListener("click", (e) => {
        e.preventDefault();
        runEvent("online");
    });

    document.querySelectorAll("[data-game]").forEach((btn) => {
        btn.addEventListener("click", () => setGame(btn.getAttribute("data-game")));
    });

    $("btn-start-crossing")?.addEventListener("click", startCrossing);
    $("btn-stop-crossing")?.addEventListener("click", () => {
        stopCrossing();
        const panel = $("tunnel-panel");
        if (panel) panel.hidden = true; /* retour à quai : le menu se replie sous la fiche */
        document.querySelector("[data-board].btn")?.focus();
    });

    document.querySelectorAll("[data-event]").forEach((btn) => {
        btn.addEventListener("click", () => runEvent(btn.getAttribute("data-event")));
    });

    document.querySelectorAll("[data-room]").forEach((btn) => {
        btn.addEventListener("click", () => setRoom(btn.getAttribute("data-room")));
    });

    document.querySelectorAll("[data-status]").forEach((btn) => {
        btn.addEventListener("click", () => setStatus(btn.getAttribute("data-status")));
    });
    $("btn-today")?.addEventListener("click", jumpToToday);

    $("secret-relic-btn")?.addEventListener("click", jumpToDuoDiscovery);
    $("btn-close-casino")?.addEventListener("click", closeCasino);
    $("token-counter")?.addEventListener("click", () => openCasino());
    initEasterEgg();

    window.addEventListener("online", () => {
        updateNetworkBanner();
        if ($("tunnel-panel")) announce("evt_msg_online");
    });
    window.addEventListener("offline", () => {
        updateNetworkBanner();
        if ($("tunnel-panel")) announce("evt_msg_offline");
    });
}

document.addEventListener("DOMContentLoaded", () => {
    currentLang = storedLang();
    userTheme = store.get(KEYS.theme)
        || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyFontSize(store.get(KEYS.font) === "1", false);
    renderTheme();
    applyLanguage(currentLang, false);
    updateTokenBadge();
    updateNetworkBanner();
    initLoader();
    initRgpd();
    initEvents();
    sendHit();
});

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch(() => {
            /* Ignoré si l'environnement ne supporte pas les Service Workers */
        });
    });
}
