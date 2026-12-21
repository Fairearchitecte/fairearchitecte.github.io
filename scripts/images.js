const sharp = require('sharp');
const glob = require('glob');
const fs = require('fs');
const path = require('path');

const SIZES = [240, 480, 600, 800, 1200];
// Plans et dessins techniques : tout fichier dont le nom contient « PLAN » ou « SANSPERTE »
// (majuscules ou minuscules). Ils sont encodés en WebP quasi sans perte, pour garder les
// traits fins, et reçoivent deux largeurs de plus pour les grands écrans haute densité.
const LOSSLESS_PATTERN = /PLAN|SANSPERTE/i;
const LOSSLESS_EXTRA_SIZES = [1800, 2400];
const INPUT_DIR = 'assets/images';
// Chemins toujours écrits avec « / », y compris sous Windows (ils finissent dans les URL du site)
const OUTPUT_DIR = path.posix.join(INPUT_DIR, 'resized');
const DATA_FILE = '_data/responsive_images.json';

const result = {};

if (fs.existsSync(OUTPUT_DIR)) {
  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
}

const files = glob.sync(`${INPUT_DIR}/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}`, {
  ignore: `${OUTPUT_DIR}/**/*`,
}).map(f => f.split(path.sep).join('/')).sort(); // ordre stable quel que soit le système, pour que le JSON généré ne change pas inutilement

(async () => {
  for (const file of files) {
    const rel = path.relative(INPUT_DIR, file).split(path.sep).join('/');
    const relKey = rel.replace(/\.[^.]+$/, ext => ext.toLowerCase());
    const metadata = await sharp(file).metadata();
    // EXIF orientations 5-8 impliquent une rotation de 90°/270° qui inverse largeur et hauteur
    const rotated = metadata.orientation >= 5 && metadata.orientation <= 8;
    const displayWidth  = rotated ? metadata.height : metadata.width;
    const displayHeight = rotated ? metadata.width  : metadata.height;
    result[relKey] = { srcset: [], src: '', width: displayWidth, height: displayHeight };

    const lossless = LOSSLESS_PATTERN.test(path.basename(file));
    // Les largeurs supplémentaires ne sont produites que si l'original est assez grand (pas d'agrandissement)
    const sizes = lossless
      ? [...SIZES, ...LOSSLESS_EXTRA_SIZES.filter(w => w <= displayWidth)]
      : SIZES;
    const webpOptions = lossless ? { nearLossless: true, quality: 60 } : { quality: 75 };

    for (const width of sizes) {
      const outPath = `${OUTPUT_DIR}/${width}/${rel.replace(/\.(jpg|jpeg|png)$/i, '.webp')}`;
      fs.mkdirSync(path.dirname(outPath), { recursive: true });

      await sharp(file)
        .rotate()          // applique l'orientation EXIF et supprime le flag du fichier de sortie
        .resize(width)
        .webp(webpOptions)
        .toFile(outPath);

      // URL encodée : dans un srcset, un espace non encodé sépare l'URL de sa largeur,
      // donc un nom comme « 02 vue ensemble.png » casserait le srcset et la visionneuse.
      result[relKey].srcset.push(`${encodeURI('/' + outPath)} ${width}w`);
    }

    result[relKey].src = encodeURI(`/${OUTPUT_DIR}/800/${rel.replace(/\.(jpg|jpeg|png)$/i, '.webp')}`);

    // Les pages citent le fichier avec son extension d'origine (ex. « .JPG ») :
    // on ajoute aussi cette clé, sinon l'image n'est pas trouvée et l'original lourd est servi.
    if (rel !== relKey) result[rel] = result[relKey];
  }

  fs.mkdirSync('_data', { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(result, null, 2));
  console.log(`Données écrites dans ${DATA_FILE}`);
})();