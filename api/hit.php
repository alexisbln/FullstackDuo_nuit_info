<?php
declare(strict_types=1);

/**
 * Mesure d'audience maison, sans cookie, sans IP, sans identifiant.
 * Enregistre uniquement : date+heure (à la minute) et nom de page.
 * - POST p=<page> : enregistre une visite (sauf en-tête "Ne pas me suivre" = DNT: 1)
 * - GET           : renvoie seulement le total
 * Conservation : 13 mois maximum (purge automatique).
 */
date_default_timezone_set('Europe/Paris');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const PAGES = ['index', 'mentions-legales', 'produit'];
const RETENTION = '-13 months';
const MAX_BYTES = 5 * 1024 * 1024;

$dir  = dirname(__DIR__) . '/data';
$file = $dir . '/stats.csv';

if (!is_dir($dir)) {
    @mkdir($dir, 0755, true);
}
$guard = $dir . '/.htaccess'; /* le fichier de stats n'est pas lisible directement : seul stats.php l'affiche */
if (is_dir($dir) && !file_exists($guard)) {
    @file_put_contents($guard, "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
}

function countVisits(string $file): int
{
    if (!is_file($file)) {
        return 0;
    }
    $n = 0;
    $h = fopen($file, 'r');
    if (!$h) {
        return 0;
    }
    while (fgets($h) !== false) {
        $n++;
    }
    fclose($h);
    return $n;
}

function purgeOld(string $file): void
{
    $cutoff = date('Y-m-d H:i', strtotime(RETENTION));
    $lines = @file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [];
    $kept = array_filter($lines, static fn(string $l): bool => substr($l, 0, 16) >= $cutoff);
    @file_put_contents($file, $kept ? implode("\n", $kept) . "\n" : '', LOCK_EX);
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $page = (string)($_POST['p'] ?? '');
    if (!in_array($page, PAGES, true)) {
        http_response_code(400);
        echo json_encode(['error' => 'page inconnue']);
        exit;
    }
    $dnt = ($_SERVER['HTTP_DNT'] ?? '') === '1';
    $small = !is_file($file) || filesize($file) < MAX_BYTES;
    if (!$dnt && $small && is_dir($dir)) {
        file_put_contents($file, date('Y-m-d H:i') . ';' . $page . "\n", FILE_APPEND | LOCK_EX);
        if (random_int(1, 50) === 1) {
            purgeOld($file);
        }
    }
}

echo json_encode(['total' => countVisits($file)]);
