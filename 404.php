<?php
http_response_code(404);
header('Cache-Control: no-store');
?>
<!DOCTYPE html>
<html lang="fr" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex" />
  <title>404 — La banque a sauté | Musée des Réussites</title>
  <script src="/assets/js/theme-init.js"></script>
  <link rel="stylesheet" href="/assets/css/style.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <div>
        <p class="eyebrow">Casino du Temps • Erreur 404 / Error 404</p>
        <h1>🎰 La banque a sauté !</h1>
      </div>
      <div class="header-actions">
        <a href="/index.php" class="btn btn-primary">Retour au musée / Back to the museum</a>
      </div>
    </div>
  </header>

  <main class="container legal-page">
    <section class="legal-card">
      <h2>7️⃣ 0️⃣ 4️⃣ — Cette page n'existe pas (ou plus)</h2>
      <p>Le croupier a cherché partout dans la frise de 1950 à 2046 : aucune carte ne correspond à cette adresse. Aucun jeton n'a été perdu, et aucun argent réel n'est en jeu.</p>
      <p lang="en">The croupier searched the whole 1950–2046 timeline: no card matches this address. No tokens were lost, and no real money is involved.</p>
      <p><a href="/index.php" class="btn btn-secondary">🎴 Tirer une nouvelle page / Draw a new page</a></p>
    </section>
  </main>
</body>
</html>
