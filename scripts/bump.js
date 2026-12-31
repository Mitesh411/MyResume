const fs = require("fs");
const path = require("path");

// ── Date formatting ──

function formatDate(date = new Date()) {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

// ── Cache-busting version updater ──

/**
 * Updates the three `?v=` asset query strings in `index.html` and
 * `const VERSION` in `sw.js` to the same YYYYMMDD version.
 */
function bumpVersion(root, version = formatDate()) {
  if (!/^\d{8}$/.test(version)) {
    throw new Error(`Invalid version "${version}": expected YYYYMMDD.`);
  }

  const indexPath = path.join(root, "index.html");
  const swPath = path.join(root, "sw.js");

  const indexHtml = fs.readFileSync(indexPath, "utf8");
  const assetPattern = /(assets\/(?:css\/(?:styles|hero)\.css|js\/main\.js)\?v=)\d{8}/g;
  const assetMatches = indexHtml.match(assetPattern) || [];
  if (assetMatches.length !== 3) {
    throw new Error(`Expected 3 versioned asset links in index.html, found ${assetMatches.length}.`);
  }
  const nextIndexHtml = indexHtml.replace(assetPattern, `$1${version}`);

  const swJs = fs.readFileSync(swPath, "utf8");
  const swPattern = /(const VERSION = ")\d{8}(";)/g;
  const swMatches = swJs.match(swPattern) || [];
  if (swMatches.length !== 1) {
    throw new Error(`Expected 1 VERSION declaration in sw.js, found ${swMatches.length}.`);
  }
  const nextSwJs = swJs.replace(swPattern, `$1${version}$2`);

  fs.writeFileSync(indexPath, nextIndexHtml, "utf8");
  fs.writeFileSync(swPath, nextSwJs, "utf8");

  return { version, updatedAssets: assetMatches.length };
}

if (require.main === module) {
  const root = path.resolve(__dirname, "..");
  const version = process.argv[2] || formatDate();
  const result = bumpVersion(root, version);
  console.log(`Bumped cache-busting version to ${result.version} (${result.updatedAssets} links in index.html + VERSION in sw.js).`);
}

module.exports = { formatDate, bumpVersion };
