<?php

declare(strict_types=1);

require_once __DIR__ . '/includes/products.php';
require_once __DIR__ . '/includes/produit-header.php';

function h(mixed $v): string
{
    return htmlspecialchars((string) $v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function stars(float $rating, int $count): string
{
    if ($rating <= 0) {
        return '';
    }
    $label = number_format($rating, 1, ',', '') . ' sur 5, ' . number_format($count, 0, ',', ' ') . ' avis';
    return '<p class="rating" aria-label="' . h($label) . '">'
        . '<span class="stars" style="--rating:' . h($rating) . '" aria-hidden="true">★★★★★</span>'
        . '<span class="rating__txt" aria-hidden="true"><strong>' . h(number_format($rating, 1, ',', '')) . '</strong> (' . h(number_format($count, 0, ',', ' ')) . ')</span></p>';
}

// Produit vedette : la plus grosse remise, sinon le premier
$featured = null;
foreach ($products as $p) {
    if (($p['discount'] ?? 0) > ($featured['discount'] ?? -1)) {
        $featured = $p;
    }
}
$featured ??= $products[0] ?? null;
?>

<?php if ($featured !== null): ?>
<section class="hero" id="editorial-hero" aria-labelledby="hero-title">
  <div class="hero__inner">
    <div class="hero__copy">
      <h1 class="hero__title" id="hero-title">Prêt pour la sortie de samedi&nbsp;?</h1>
      <p class="hero__sub">Vélos, textile, accessoires. La fiche s'adapte à ton niveau : simple pour démarrer, technique pour choisir au gramme près.</p>
      <div class="hero__actions">
        <button type="button" class="btn-hero" data-open-product="<?= h($featured['id']) ?>">Découvrir <?= h($featured['brand']) ?></button>
        <a class="btn-ghost" href="#catalog">Voir tout le catalogue</a>
      </div>
      <ul class="trust">
        <li>Expédié sous 48 h</li>
        <li>Cadre garanti à vie</li>
        <li>Seconde Vie -25 %</li>
      </ul>
    </div>

    <article class="hero__product" aria-label="Produit à la une">
      <?php if (($featured['discount'] ?? 0) > 0): ?>
        <span class="sticker">-<?= (int) $featured['discount'] ?> %</span>
      <?php endif; ?>
      <?php if (($featured['image'] ?? '') !== ''): ?>
        <img src="<?= h($featured['image']) ?>" alt="<?= h($featured['title']) ?>" />
      <?php endif; ?>
      <div class="hero__product-info">
        <span class="hero__brand"><?= h($featured['brand']) ?></span>
        <h2><?= h($featured['title']) ?></h2>
        <?= stars((float) ($featured['rating'] ?? 0), (int) ($featured['reviews_count'] ?? 0)) ?>
        <p class="price-row">
          <strong class="price"><?= h($featured['price']) ?></strong>
          <?php if (($featured['old_price'] ?? '') !== ''): ?><s class="price-old"><?= h($featured['old_price']) ?></s><?php endif; ?>
        </p>
      </div>
    </article>
  </div>
</section>
<?php endif; ?>

<div class="toolbar" role="toolbar" aria-label="Filtres">
  <div class="filter-pills" id="category-filter-pills">
    <button type="button" class="filter-pill is-active" data-cat="all">Tout</button>
    <button type="button" class="filter-pill" data-cat="gear">Vélos</button>
    <button type="button" class="filter-pill" data-cat="apparel">Autres sports</button>
  </div>
  <div class="persona-pill" id="persona-label" aria-live="polite">Profil : Débutant</div>
</div>

<main class="catalog-container" id="catalog">
  <?php foreach ($products as $product): ?>
    <?php
      $brand = (string) ($product['brand'] ?? '');
      $title = (string) ($product['title'] ?? '');
      $price = (string) ($product['price'] ?? '');
      $oldPrice = (string) ($product['old_price'] ?? '');
      $discount = (int) ($product['discount'] ?? 0);
      $image = (string) ($product['image'] ?? '');
      $inStock = (bool) ($product['in_stock'] ?? true);
      $priceTier = (($product['price_tier'] ?? 'low') === 'high') ? 'high' : 'low';
      $basicSummary = (string) ($product['basic_summary'] ?? '');
      $perks = is_array($product['perks'] ?? null) ? $product['perks'] : [];
      $techSpecs = is_array($product['tech_specs'] ?? null) ? $product['tech_specs'] : [];
      $colors = is_array($product['colors'] ?? null) ? $product['colors'] : [];
      $sizes = is_array($product['sizes'] ?? null) ? $product['sizes'] : [];
      $cta = (string) ($product['cta'] ?? 'Ajouter au panier');

      $searchBlob = mb_strtolower(
          $brand . ' ' . $title . ' ' . $basicSummary . ' ' . implode(' ', $perks),
          'UTF-8'
      );
      $techJson = json_encode($techSpecs, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP);
    ?>
    <article
      class="product-card"
      tabindex="0"
      aria-label="Voir la fiche : <?= h($title) ?>"
      data-id="<?= h($product['id'] ?? '') ?>"
      data-kind="<?= $priceTier === 'high' ? 'gear' : 'apparel' ?>"
      data-persona="basique"
      data-mode="simple"
      data-price-tier="<?= h($priceTier) ?>"
      data-image="<?= h($image) ?>"
      data-sizes="<?= h(json_encode(array_map(static fn ($z) => $z['label'], $sizes), JSON_UNESCAPED_UNICODE)) ?>"
      data-search="<?= h($searchBlob) ?>"
      data-tech-specs="<?= h((string) $techJson) ?>"
    >
      <div class="product-visual">
        <?php if ($discount > 0): ?><span class="sticker">-<?= $discount ?> %</span><?php endif; ?>
        <?php if (!$inStock): ?><span class="stock stock--out">Épuisé</span><?php endif; ?>
        <?php if ($image !== ''): ?>
          <img src="<?= h($image) ?>" alt="<?= h($title) ?>" loading="lazy" />
        <?php endif; ?>
      </div>

      <div class="product-card__body">
        <div class="product-card__top">
          <span class="product-card__brand"><?= h($brand) ?></span>
          <span class="tag"><?= $priceTier === 'high' ? 'Performance' : 'Essentiel' ?></span>
        </div>

        <h2 class="product-card__title"><?= h($title) ?></h2>
        <?= stars((float) ($product['rating'] ?? 0), (int) ($product['reviews_count'] ?? 0)) ?>

        <div class="price-row">
          <p class="product-card__price"><?= h($price) ?></p>
          <?php if ($oldPrice !== ''): ?><s class="price-old"><?= h($oldPrice) ?></s><?php endif; ?>
        </div>

        <p class="product-card__basic"><?= h($basicSummary) ?></p>

        <?php if ($perks !== []): ?>
          <ul class="product-card__perks">
            <?php foreach ($perks as $perk): ?>
              <li><?= h($perk) ?></li>
            <?php endforeach; ?>
          </ul>
        <?php endif; ?>

        <section class="product-card__tech" aria-label="Fiche technique" hidden>
          <h3>Spécifications techniques</h3>
          <?php if ($techSpecs !== []): ?>
            <dl>
              <?php foreach ($techSpecs as $label => $val): ?>
                <div><dt><?= h($label) ?></dt><dd><?= h($val) ?></dd></div>
              <?php endforeach; ?>
            </dl>
          <?php else: ?>
            <p class="product-card__tech-empty">Aucune spec détaillée pour cet article.</p>
          <?php endif; ?>
        </section>

        <?php if ($colors !== [] || $sizes !== []): ?>
          <div class="options">
            <?php if ($colors !== []): ?>
              <ul class="swatches" aria-label="Coloris">
                <?php foreach ($colors as $c): ?>
                  <li class="swatch<?= $c['in_stock'] ? '' : ' swatch--out' ?>" style="--sw:<?= h($c['hex']) ?>" title="<?= h($c['label']) ?><?= $c['in_stock'] ? '' : ' (épuisé)' ?>"></li>
                <?php endforeach; ?>
              </ul>
            <?php endif; ?>
            <?php if ($sizes !== []): ?>
              <ul class="sizes" aria-label="Tailles">
                <?php foreach ($sizes as $sz): ?>
                  <li class="size<?= $sz['in_stock'] ? '' : ' size--out' ?>"><?= h($sz['label']) ?></li>
                <?php endforeach; ?>
              </ul>
            <?php endif; ?>
          </div>
        <?php endif; ?>

        <button type="button" class="product-card__cta"<?= $inStock ? '' : ' disabled' ?>><?= $inStock ? h($cta) : 'Indisponible' ?></button>
      </div>
    </article>
  <?php endforeach; ?>

  <p class="empty-state" id="empty-state" hidden>Rien ne correspond à ta recherche. Essaie « vélo », « chaussettes » ou « SRAM ».</p>
</main>

<dialog class="product-modal" id="product-modal" aria-label="Fiche produit">
  <div class="product-modal__box">
    <button type="button" class="product-modal__close" id="modal-close" aria-label="Fermer la fiche">✕</button>
    <div id="modal-content"></div>
  </div>
</dialog>

<?php require_once __DIR__ . '/includes/produit-footer.php'; ?>