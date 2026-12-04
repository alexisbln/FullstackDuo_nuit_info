<!DOCTYPE html>
<html lang="fr" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="Musée des Réussites de l'Humanité (1950–2046) — Nuit de l'Info 2026 : frise chronologique, cartes à collectionner, mode hors-ligne et traversée sous la Manche." />
  <title data-i18n="site_title">Musée des Réussites (1950–2046) — Nuit de l'Info 2026</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E🏛️%3C/text%3E%3C/svg%3E" />
  <script src="assets/js/theme-init.js"></script>
  <link rel="stylesheet" href="assets/css/style.css" />
</head>
<body data-coffee-loader>
  <a href="#main-content" class="skip-link" data-i18n="skip_to_content">Aller au contenu principal</a>

  <!-- Annonces vocales (lecteurs d'écran) et message visuel des événements -->
  <div id="live-region" class="visually-hidden" role="status" aria-live="polite"></div>
  <div id="event-toast" class="event-toast" aria-hidden="true" hidden></div>

  <!-- Barre d'état coupure réseau -->
  <div id="network-banner" class="network-banner" role="status" aria-live="polite" hidden>
    <span id="network-banner-text" data-i18n="offline_mode">Mode hors-ligne : la frise, le quiz et vos préférences restent disponibles ; statistiques et partage reprendront au retour du réseau.</span>
    <button type="button" id="btn-restore-net" class="btn btn-chip" data-i18n="restore_net" hidden>Rétablir le réseau</button>
  </div>

  <header class="site-header">
    <div class="container header-inner">
      <div>
        <p class="eyebrow" data-i18n="eyebrow">Nuit de l'Info 2026 • Édition 20 ans</p>
        <h1 data-i18n="hero_title">Le Musée des Réussites de l'Humanité (1950–2046)</h1>
      </div>

      <div class="header-actions" role="group" aria-label="Options d'affichage et navigation" data-i18n-aria="aria_options">
        <button type="button" id="btn-lang" class="btn btn-secondary" lang="en" aria-label="Switch to English">EN</button>
        <button type="button" id="btn-theme" class="btn btn-secondary">Mode sombre</button>
        <button type="button" id="btn-font" class="btn btn-secondary" aria-pressed="false" data-i18n="toggle_font">Texte +</button>
      </div>
    </div>
  </header>

  <main id="main-content" class="container">
    <!-- Panneau repliable : Navette-Musée sous la Manche -->
    <section id="tunnel-panel" class="tunnel-panel" aria-labelledby="tunnel-heading" hidden>
      <div class="tunnel-header">
        <div>
          <span class="exhibit-year" data-i18n="shuttle_tag">EXTENSION VOYAGE • NAVETTE SOUS LA MANCHE</span>
          <h2 id="tunnel-heading" data-i18n="tunnel_title">Embarquement : traversée de 35 minutes</h2>
          <p id="tunnel-status" class="tunnel-status">À quai — Le musée est prêt. Démarrez la traversée pour tester la résilience hors-ligne.</p>
        </div>
        <div class="tunnel-controls">
          <button type="button" id="btn-start-crossing" class="btn btn-primary" data-i18n="start_crossing">Démarrer la traversée</button>
          <button type="button" id="btn-stop-crossing" class="btn btn-secondary" data-i18n="stop_crossing">Retour à quai</button>
        </div>
      </div>

      <div class="crossing-progress">
        <label id="crossing-label" for="crossing-progress">Traversée : minute 0 / 35</label>
        <progress id="crossing-progress" max="35" value="0"></progress>
        <p id="crossing-next" class="crossing-next"></p>
      </div>

      <div class="tunnel-events" role="group" aria-label="Événements de la traversée" data-i18n-aria="aria_events">
        <button type="button" class="btn btn-chip" data-event="remous" data-i18n="evt_remous">🌊 Remous sous la Manche</button>
        <button type="button" id="btn-evt-tunnel" class="btn btn-chip" data-event="tunnel" aria-pressed="false">🌑 Passage dans le tunnel</button>
        <button type="button" class="btn btn-chip" data-event="uk" data-i18n="evt_uk">🇬🇧 Contrôle britannique (EN)</button>
        <button type="button" class="btn btn-chip" data-event="fr" data-i18n="evt_fr">🇫🇷 Retour côté français (FR)</button>
        <button type="button" id="btn-evt-offline" class="btn btn-chip" data-event="offline_toggle" aria-pressed="false" data-i18n="evt_offline">📡 Simuler coupure réseau</button>
        <button type="button" id="btn-evt-family" class="btn btn-chip" data-event="family" aria-expanded="false" aria-controls="family-zone" data-i18n="evt_family">🎲 Pause en famille</button>
      </div>

      <div id="family-zone" class="family-zone" hidden>
        <h3 data-i18n="family_title">Pause en famille — Quiz Express (100 % hors-ligne)</h3>
        <p data-i18n="family_desc">Testez vos connaissances sur la traversée et les réussites sans connexion.</p>
        <div id="game-tabs" class="game-tabs" role="group" aria-label="Choix du mini-jeu" data-i18n-aria="aria_games">
          <button type="button" class="btn btn-chip is-active" data-game="quiz" aria-pressed="true" data-i18n="game_quiz">🎫 Quiz</button>
          <button type="button" class="btn btn-chip" data-game="memory" aria-pressed="false" data-i18n="game_memory">🃏 Memory FR/EN</button>
          <button type="button" class="btn btn-chip" data-game="hunt" aria-pressed="false" data-i18n="game_hunt">🔎 Chasse au trésor</button>
        </div>
        <p id="passport-strip" class="passport-strip"></p>
        <div id="minigame-mount"></div>
      </div>
    </section>

    <!-- Panneau repliable : Casino du Temps (TCG), rattaché à sa fiche dans la frise -->
    <section id="casino-panel" class="tunnel-panel casino-panel" aria-labelledby="casino-heading" hidden>
      <div class="tunnel-header">
        <div>
          <span class="exhibit-year" data-i18n="casino_panel_tag">EXTENSION CASINO • CARTES À COLLECTIONNER</span>
          <h2 id="casino-heading" data-i18n="casino_panel_title">Casino du Temps</h2>
        </div>
        <div class="tunnel-controls">
          <button type="button" id="btn-close-casino" class="btn btn-secondary" data-i18n="casino_close">Quitter le casino</button>
        </div>
      </div>
      <div id="casino-mount"></div>
    </section>

    <!-- Grande Frise Chronologique Verticale (1950 -> 2046) -->
    <section class="museum-section" aria-labelledby="museum-heading">
      <div class="section-head">
        <div>
          <h2 id="museum-heading" data-i18n="museum_heading">Grande Frise Chronologique (1950 → 2046)</h2>
          <p data-i18n="museum_subtitle">Des origines de 1950 jusqu'aux réussites de 2046 — incluant la découverte de Théo &amp; Alexis.</p>
        </div>
        <div class="museum-stats">
          <span id="discovery-counter" class="badge">Découvertes : 0 / 37</span>
          <button type="button" id="token-counter" class="badge badge-btn">🪙 Jetons : 10</button>
          <span id="token-live" class="visually-hidden" role="status" aria-live="polite"></span>
          <span id="audience-counter" class="badge">Visites du site : —</span>
        </div>
      </div>

      <div class="timeline-axis-bar" aria-hidden="true">
        <span data-i18n="timeline_top">▲ 1950 — Les fondations</span>
        <span data-i18n="timeline_bottom">▼ 2046 — Horizon &amp; Découverte Théo &amp; Alexis</span>
      </div>

      <div id="room-filters" class="room-filters" role="group" aria-label="Salles du musée" data-i18n-aria="aria_rooms">
        <button type="button" class="btn btn-chip is-active" data-room="all" aria-pressed="true" data-i18n="room_all">🏛️ Toutes les salles</button>
        <button type="button" class="btn btn-chip" data-room="mobilite" aria-pressed="false" data-i18n="room_mobilite">🚆 Mobilité &amp; Tunnel</button>
        <button type="button" class="btn btn-chip" data-room="sport" aria-pressed="false" data-i18n="room_sport">🚴 Sport &amp; Santé</button>
        <button type="button" class="btn btn-chip" data-room="energie" aria-pressed="false" data-i18n="room_energie">⚡ Énergie &amp; Climat</button>
        <button type="button" class="btn btn-chip" data-room="numerique" aria-pressed="false" data-i18n="room_numerique">🛰️ Numérique &amp; Espace</button>
          <button type="button" id="btn-today" class="btn btn-chip" data-i18n="today_jump">📍 Aller à aujourd'hui</button>
      </div>
      <p id="room-status" class="visually-hidden" role="status"></p>

      <div id="salles-musee" class="timeline-vertical">
        <!-- Rempli dynamiquement via app.js -->
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div>
        <p data-i18n="footer_text">Projet Nuit de l'Info 2026 — Binôme BUT Info Calais (Théo &amp; Alexis).</p>
        <div class="share-links" role="group" aria-label="Partager le projet" data-i18n-aria="aria_share">
          <span data-i18n="share_label">Partager :</span>
          <a id="share-x" class="link-btn" href="https://twitter.com/intent/tweet?text=D%C3%A9couvrez%20la%20Grande%20Frise%20du%20Mus%C3%A9e%201950-2046%20(Nuit%20de%20l%27Info%202026)" target="_blank" rel="noopener noreferrer">X / Twitter</a>
          <a id="share-linkedin" class="link-btn" href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fgithub.com%2Falexisbln%2FFullstackDuo_nuit_info" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </div>

      <div class="footer-links">
        <a href="mentions-legales.php" data-i18n="legal_link">Mentions légales &amp; RGPD</a>
        <a href="stats.php" data-i18n="stats_link">Statistiques d'audience</a>
        <a href="litha-demo.html" data-i18n="litha_demo_link">Démo du loader Litha</a>
        <button type="button" id="btn-open-rgpd" class="link-btn" data-i18n="manage_rgpd">Préférences locales</button>
        <button type="button" id="secret-relic-btn" class="relic-btn" title="Aller à l'étape 2046 de Théo et Alexis" aria-label="Aller à l'étape 2046 de Théo et Alexis" data-i18n-aria="aria_relic">✦ 2046</button>
      </div>
    </div>
  </footer>

  <!-- Bandeau de préférences : accepter et refuser ont le même poids, le refus est réellement appliqué -->
  <div id="rgpd-banner" class="rgpd-banner" role="dialog" aria-labelledby="rgpd-title" aria-describedby="rgpd-desc" hidden>
    <div>
      <h2 id="rgpd-title" data-i18n="rgpd_title">Vos préférences, vos choix (conforme by design)</h2>
      <p id="rgpd-desc" data-i18n="rgpd_desc">Aucun cookie, aucune publicité, aucun traceur tiers. Souhaitez-vous mémoriser vos préférences (langue, thème, taille du texte, progression, score) sur cet appareil ? Si vous refusez, rien n'est conservé après la fermeture de l'onglet, hormis votre choix lui-même, mémorisé 6 mois pour ne pas vous le redemander.</p>
    </div>
    <div class="rgpd-actions">
      <button type="button" id="rgpd-accept" class="btn btn-primary" data-i18n="rgpd_save">Accepter</button>
      <button type="button" id="rgpd-refuse" class="btn btn-primary" data-i18n="rgpd_refuse">Refuser</button>
      <a href="mentions-legales.php" class="btn btn-secondary" data-i18n="legal_link">Mentions légales &amp; RGPD</a>
    </div>
  </div>

  <script src="assets/js/coffee-loader.umd.js"></script>
  <script src="assets/js/app.js"></script>
</body>
</html>
