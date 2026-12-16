/**
 * Copia os arquivos estáticos das dependências instaladas via NPM para assets/vendor/.
 * Assim o projeto funciona tanto localmente quanto publicado no GitHub Pages (onde node_modules/ é ignorado).
 */
const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");

const filesToCopy = [
  {
    from: "node_modules/bootstrap/dist/js/bootstrap.bundle.min.js",
    to: "assets/vendor/bootstrap/bootstrap.bundle.min.js",
  },
  {
    from: "node_modules/bootstrap-icons/font/bootstrap-icons.min.css",
    to: "assets/vendor/bootstrap-icons/bootstrap-icons.min.css",
  },
  {
    from: "node_modules/jquery/dist/jquery.min.js",
    to: "assets/vendor/jquery/jquery.min.js",
  },
  {
    from: "node_modules/jquery-mask-plugin/dist/jquery.mask.min.js",
    to: "assets/vendor/jquery-mask-plugin/jquery.mask.min.js",
  },
];

for (const item of filesToCopy) {
  const srcPath = path.join(rootDir, item.from);
  const destPath = path.join(rootDir, item.to);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.copyFileSync(srcPath, destPath);
}

// Copia as fontes do Bootstrap Icons (referenciadas via ./fonts/ dentro de bootstrap-icons.min.css)
const iconsFontsSrc = path.join(rootDir, "node_modules/bootstrap-icons/font/fonts");
const iconsFontsDest = path.join(rootDir, "assets/vendor/bootstrap-icons/fonts");
fs.mkdirSync(iconsFontsDest, { recursive: true });

for (const fileName of fs.readdirSync(iconsFontsSrc)) {
  fs.copyFileSync(path.join(iconsFontsSrc, fileName), path.join(iconsFontsDest, fileName));
}

console.log("Arquivos de assets/vendor/ sincronizados com sucesso.");
