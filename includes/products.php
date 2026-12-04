<?php

declare(strict_types=1);

$fallbackProducts = [
    [
        'id' => 'rs-100-socks',
        'brand' => 'Kiprun',
        'title' => 'Chaussettes de running lot de 3 paires RS 100',
        'price' => '3,79 €',
        'price_tier' => 'low',
        'basic_summary' => '3 paires toutes simples pour courir ou marcher sans se prendre la tête.',
        'perks' => [
            'Lot de 3 paires',
            'Confortables et faciles à laver à 40 °C',
            'Tailles 35/38 à 43/46',
        ],
        'tech_specs' => [
            'Composition' => '79 % coton, 18 % polyester, 2 % polyamide, 1 % élasthanne',
            'Renforts' => 'Bouclette talon et pointe',
            'Poids SKU' => '0,112 kg à 0,138 kg',
        ],
        'cta' => 'Prendre le lot',
    ],
    [
        'id' => 'grvl-af-apex',
        'brand' => 'Van Rysel',
        'title' => 'Vélo / VTT Gravel GRVL AF SRAM Apex 1x12v',
        'price' => '1 149,99 €',
        'price_tier' => 'high',
        'basic_summary' => 'Un vélo polyvalent pour rouler sur route et chemins tranquilles.',
        'perks' => [
            'Cadre garanti à vie, fourche 5 ans',
            'Tailles XS à XL',
            'Prêt pour les sorties chemins & balades',
        ],
        'tech_specs' => [
            'Transmission' => 'SRAM Apex 1x12v — plateau 40T, cassette 11-44T',
            'Châssis' => 'Alu 6061 double épaisseur + fourche carbone',
            'Roues / Pneus' => 'Jantes alu 6069 (27 mm int.), pneus 45 mm (max 50 mm)',
            'Axes & Poids' => '12x100 mm / 12x142 mm — 10,50 kg à 10,98 kg (max 110 kg)',
        ],
        'cta' => 'Voir le vélo',
    ],
];

function decodeJsOrJson(string $rawContent): ?array
{
    $trimmed = trim($rawContent);
    if ($trimmed === '') {
        return null;
    }

    // Essai JSON direct
    $decoded = json_decode($trimmed, true);
    if (is_array($decoded)) {
        return $decoded;
    }

    // Si c'est un fichier JS (ex: const data = [...] ou module.exports = [...]), extrait le bloc [...] ou {...}
    if (preg_match('/(\[[\s\S]*\]|\{[\s\S]*\})/', $trimmed, $matches)) {
        $candidate = $matches[1];
        $decodedJs = json_decode($candidate, true);
        if (is_array($decodedJs)) {
            return $decodedJs;
        }
    }

    return null;
}

function extractProductList(array $decoded): array
{
    if (array_is_list($decoded)) {
        return $decoded;
    }

    foreach (['products', 'items', 'data', 'results', 'hits'] as $wrapperKey) {
        if (isset($decoded[$wrapperKey]) && is_array($decoded[$wrapperKey])) {
            return array_is_list($decoded[$wrapperKey])
                ? $decoded[$wrapperKey]
                : [$decoded[$wrapperKey]];
        }
    }

    return [$decoded];
}

function normalizeProduct(array $raw, string $fallbackId): ?array
{
    $models = is_array($raw['models'] ?? null) ? $raw['models'] : [];

    // Modèle mis en avant : le premier qui a au moins une taille en stock
    $firstModel = is_array($models[0] ?? null) ? $models[0] : [];
    foreach ($models as $m) {
        foreach (($m['skus'] ?? []) as $s) {
            if (!empty($s['availability'])) {
                $firstModel = $m;
                break 2;
            }
        }
    }
    $skus = is_array($firstModel['skus'] ?? null) ? $firstModel['skus'] : [];
    $firstSku = is_array($skus[0] ?? null) ? $skus[0] : [];

    $title = (string) (
        $raw['title'] ?? $raw['webLabel'] ?? $firstModel['webLabel'] ?? $firstSku['webLabel']
        ?? $raw['name'] ?? $raw['label'] ?? $raw['nom'] ?? $raw['produit'] ?? ''
    );
    if ($title === '') {
        return null;
    }

    $rawPrice = $raw['price'] ?? $raw['prix'] ?? $firstSku['price'] ?? $firstModel['price'] ?? null;
    if (is_array($rawPrice)) {
        $rawPrice = $rawPrice['value'] ?? $rawPrice['amount'] ?? null;
    }
    $numericPrice = is_numeric($rawPrice) ? (float) $rawPrice : null;
    $fmt = static fn (float $n): string => number_format($n, 2, ',', ' ') . ' €';
    $priceFormatted = $numericPrice !== null ? $fmt($numericPrice) : ((string) ($rawPrice ?: 'Prix NC'));

    $oldPrice = isset($firstSku['previousPrice']) && is_numeric($firstSku['previousPrice'])
        && (float) $firstSku['previousPrice'] > (float) ($numericPrice ?? 0)
        ? $fmt((float) $firstSku['previousPrice']) : '';
    $discount = $oldPrice !== '' ? (int) ($firstSku['discountRate'] ?? 0) : 0;

    $priceTier = $raw['price_tier'] ?? (($numericPrice !== null && $numericPrice >= 150) ? 'high' : 'low');
    $priceTier = $priceTier === 'high' ? 'high' : 'low';

    $summarySrc = $raw['basic_summary'] ?? $raw['summary'] ?? $raw['catchline'] ?? $raw['designedFor']
        ?? (isset($raw['description']) ? strip_tags((string) $raw['description']) : '');
    $basicSummary = trim((string) preg_replace('/\s+/u', ' ', (string) $summarySrc));
    if ($basicSummary === '') {
        $basicSummary = 'Produit prêt à l\'usage.';
    }

    // Avantages + specs : productBenefits (label => valeur) en priorité
    $perks = [];
    $techSpecs = [];
    if (is_array($raw['perks'] ?? null)) {
        $perks = array_values(array_map('strval', $raw['perks']));
    }
    foreach (($raw['productBenefits'] ?? []) as $b) {
        $label = trim((string) ($b['productBenefitLabel'] ?? ''));
        $value = trim((string) ($b['productBenefitValue'] ?? ''));
        if ($label !== '' && $value !== '') {
            $techSpecs[ucfirst($label)] = $value;
            if (!is_array($raw['perks'] ?? null)) {
                $perks[] = $value;
            }
        }
    }
    foreach (($raw['structurationValues'] ?? []) as $sv) {
        $l = trim((string) ($sv['structurationTypeLabel'] ?? ''));
        $v = trim((string) ($sv['structurationValueLabel'] ?? ''));
        if ($l !== '' && $v !== '' && !isset($techSpecs[ucfirst($l)])) {
            $techSpecs[ucfirst($l)] = $v;
        }
    }
    foreach (['tech_specs', 'technical_information', 'specs', 'caracteristiques'] as $specKey) {
        if (is_array($raw[$specKey] ?? null)) {
            foreach ($raw[$specKey] as $k => $v) {
                $techSpecs[(string) $k] = is_scalar($v) ? (string) $v : json_encode($v, JSON_UNESCAPED_UNICODE);
            }
        }
    }
    if (!empty($raw['communicationWeight']) && is_scalar($raw['communicationWeight'])) {
        $techSpecs['Poids'] = (string) $raw['communicationWeight'];
    }
    $composition = $raw['composition'] ?? ($firstModel['composition'] ?? null);
    if (!empty($composition) && is_scalar($composition)) {
        $techSpecs['Composition'] = (string) $composition;
    }
    $guarantee = trim((string) preg_replace('/^\s*\d+\s*/u', '', (string) ($raw['guarantee'] ?? '')));
    if ($guarantee !== '') {
        $techSpecs['Garantie'] = preg_replace('/\s+/u', ' ', $guarantee);
    }

    // Visuels, notes, couleurs, tailles
    $image = (string) ($firstModel['medias']['images']['product'][0]['url'] ?? $raw['image'] ?? '');
    $rating = (float) ($raw['reviews']['notation'] ?? 0);
    $reviewsCount = (int) ($raw['reviews']['count'] ?? 0);

    $colors = [];
    foreach ($models as $m) {
        $hasStock = false;
        foreach (($m['skus'] ?? []) as $s) {
            $hasStock = $hasStock || !empty($s['availability']);
        }
        foreach (($m['colors'] ?? []) as $c) {
            if (!empty($c['colorHexa'])) {
                $colors[] = ['hex' => (string) $c['colorHexa'], 'label' => (string) ($c['colorLabel'] ?? ''), 'in_stock' => $hasStock];
            }
        }
    }
    $sizes = [];
    foreach ($skus as $s) {
        if (!empty($s['size'])) {
            $sizes[] = ['label' => (string) $s['size'], 'in_stock' => !empty($s['availability'])];
        }
    }
    $inStock = false;
    foreach ($sizes as $sz) {
        $inStock = $inStock || $sz['in_stock'];
    }

    $id = (string) ($raw['id'] ?? $raw['supermodelId'] ?? $firstModel['modelId'] ?? $fallbackId);

    return [
        'id' => $id,
        'brand' => (string) ($raw['brand'] ?? $raw['brandLabel'] ?? $raw['marque'] ?? 'Catalogue'),
        'title' => $title,
        'price' => $priceFormatted,
        'old_price' => $oldPrice,
        'discount' => $discount,
        'price_tier' => $priceTier,
        'basic_summary' => $basicSummary,
        'perks' => array_slice($perks, 0, 4),
        'tech_specs' => $techSpecs,
        'image' => $image,
        'rating' => $rating,
        'reviews_count' => $reviewsCount,
        'colors' => $colors,
        'sizes' => $sizes,
        'in_stock' => $inStock,
        'cta' => (string) ($raw['cta'] ?? ($priceTier === 'high' ? 'Je le veux' : 'Ajouter au panier')),
    ];
}

$products = [];
/* Catalogue : uniquement les JSON du dossier catalogue/ (on ne scanne plus tout le projet, qui contient aussi le code du musée) */
$files = glob(dirname(__DIR__) . '/catalogue/*.json') ?: [];
sort($files);

foreach ($files as $path) {
    $content = file_get_contents($path);
    if ($content === false) {
        continue;
    }
    $decoded = json_decode($content, true);
    if (!is_array($decoded)) {
        continue;
    }

    $items = array_is_list($decoded) ? $decoded : [$decoded];
    foreach ($items as $idx => $item) {
        if (is_array($item)) {
            $normalized = normalizeProduct($item, basename($path, '.json') . '-' . $idx);
            if ($normalized !== null) {
                $products[] = $normalized;
            }
        }
    }
}

if ($products === []) {
    $products = $fallbackProducts;
}
