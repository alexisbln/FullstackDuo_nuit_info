<?php
declare(strict_types=1);
date_default_timezone_set('Europe/Paris');
header('Cache-Control: no-store');

$file = __DIR__ . '/data/stats.csv';
$lines = is_file($file) ? (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: []) : [];

$total = count($lines);
$byPage = [];
$byDay = [];
foreach ($lines as $line) {
    [$when, $page] = array_pad(explode(';', $line, 2), 2, '?');
    $byPage[$page] = ($byPage[$page] ?? 0) + 1;
    $day = substr($when, 0, 10);
    $byDay[$day] = ($byDay[$day] ?? 0) + 1;
}
arsort($byPage);
krsort($byDay);
$byDay = array_slice($byDay, 0, 14, true);
$last = array_slice(array_reverse($lines), 0, 15);

function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); }
?>
<!DOCTYPE html>
<html lang="fr" data-theme="light" data-lang-fixed>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex" />
  <title>Statistiques d'audience — Nuit de l'Info 2026</title>
  <script src="assets/js/theme-init.js"></script>
  <link rel="stylesheet" href="assets/css/style.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <div>
        <p class="eyebrow">Mesure d'audience maison • sans cookie, sans IP</p>
        <h1>Statistiques d'audience (lecture seule)</h1>
      </div>
      <div class="header-actions">
        <a href="index.php" class="btn btn-primary">Retour au musée</a>
        <a href="mentions-legales.php" class="btn btn-secondary">Mentions légales &amp; RGPD</a>
      </div>
    </div>
  </header>

  <main class="container legal-page">
    <section class="legal-card">
      <h2>Visites enregistrées</h2>
      <p class="stat-total"><?= $total ?></p>
      <p>Chaque visite = une ligne « date et heure à la minute + page ». Aucune adresse IP, aucun identifiant. Les visites faites après un refus (bouton « Refuser ») ou avec « Ne pas me suivre » ne sont pas comptées ; seule la page vue avant votre réponse au bandeau a pu l'être. Conservation : 13 mois maximum.</p>
    </section>

    <section class="legal-card">
      <h2>Par page</h2>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th scope="col">Page</th><th scope="col">Visites</th></tr></thead>
        <tbody>
        <?php foreach ($byPage as $page => $n): ?>
          <tr><td><?= h((string)$page) ?></td><td><?= $n ?></td></tr>
        <?php endforeach; if (!$byPage): ?>
          <tr><td colspan="2">Aucune visite pour l'instant.</td></tr>
        <?php endif; ?>
        </tbody>
      </table></div>
    </section>

    <section class="legal-card">
      <h2>14 derniers jours</h2>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th scope="col">Jour</th><th scope="col">Visites</th></tr></thead>
        <tbody>
        <?php foreach ($byDay as $day => $n): ?>
          <tr><td><?= h((string)$day) ?></td><td><?= $n ?></td></tr>
        <?php endforeach; if (!$byDay): ?>
          <tr><td colspan="2">—</td></tr>
        <?php endif; ?>
        </tbody>
      </table></div>
    </section>

    <section class="legal-card">
      <h2>15 dernières visites</h2>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th scope="col">Date et heure</th><th scope="col">Page</th></tr></thead>
        <tbody>
        <?php foreach ($last as $line): [$when, $page] = array_pad(explode(';', $line, 2), 2, '?'); ?>
          <tr><td><?= h($when) ?></td><td><?= h($page) ?></td></tr>
        <?php endforeach; if (!$last): ?>
          <tr><td colspan="2">—</td></tr>
        <?php endif; ?>
        </tbody>
      </table></div>
    </section>
  </main>

  <script src="assets/js/app.js"></script>
</body>
</html>
