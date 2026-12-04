/* Réduit le poids des PNG de assets/img sans changer leurs noms (aucune référence à modifier).
   Usage (depuis la racine du projet) :  node tools/compress-images.js
   Prérequis : npm install --no-save sharp
   Chaque image est redimensionnée à 1200 px de large maximum, puis enregistrée en PNG à palette.
   Un fichier n'est remplacé que s'il devient plus léger. */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const DIR = path.join(__dirname, "..", "assets", "img");
const MAX_WIDTH = 1200;

(async () => {
  const files = fs.readdirSync(DIR).filter((f) => f.toLowerCase().endsWith(".png"));
  let before = 0, after = 0;

  for (const f of files) {
    const file = path.join(DIR, f);
    const original = fs.readFileSync(file);
    const out = await sharp(original)
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .png({ palette: true, quality: 80, compressionLevel: 9, effort: 10 })
      .toBuffer();

    before += original.length;
    if (out.length < original.length) {
      fs.writeFileSync(file, out);
      after += out.length;
      console.log(f.padEnd(60), (original.length / 1024) | 0, "Ko ->", (out.length / 1024) | 0, "Ko");
    } else {
      after += original.length;
      console.log(f.padEnd(60), "déjà léger, ignoré");
    }
  }
  console.log("\nTotal :", (before / 1048576).toFixed(1), "Mo ->", (after / 1048576).toFixed(1), "Mo");
})().catch((e) => { console.error(e); process.exit(1); });