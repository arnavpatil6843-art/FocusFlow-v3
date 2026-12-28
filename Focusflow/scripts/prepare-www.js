const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const www = path.join(root, 'www');

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

console.log('[Nexora Prepare] Cleaning and rebuilding www/ directory...');

// 1. Clean and recreate www folder
if (fs.existsSync(www)) {
  fs.rmSync(www, { recursive: true, force: true });
}
fs.mkdirSync(www, { recursive: true });

// 2. Copy root web files
['index.html', 'manifest.json', 'sw.js'].forEach((f) => {
  const p = path.join(root, f);
  if (fs.existsSync(p)) {
    fs.copyFileSync(p, path.join(www, f));
    console.log(`[Copied Root] ${f}`);
  }
});

// 3. Copy asset, stylesheet, script, and vendor folders recursively
['css', 'js', 'assets'].forEach((d) => {
  const srcDir = path.join(root, d);
  const destDir = path.join(www, d);
  if (fs.existsSync(srcDir)) {
    copyRecursive(srcDir, destDir);
    console.log(`[Copied Folder] ${d}/ -> www/${d}/`);
  }
});

// 4. Auto-detect master icon safely
const possibleIconNames = [
  'icon-512.png', 'icon512.png', 'icon-192.png', 'icon192.png', 'logo.png', 'icon.png'
];

let masterIcon = null;
const iconsDir = path.join(root, 'assets', 'icons');
for (const name of possibleIconNames) {
  const candidate = path.join(iconsDir, name);
  if (fs.existsSync(candidate)) {
    masterIcon = candidate;
    break;
  }
}

if (masterIcon) {
  const wwwIconsDir = path.join(www, 'assets', 'icons');
  fs.mkdirSync(wwwIconsDir, { recursive: true });
  for (const target of ['icon-512.png', 'icon-192.png', 'icon512.png', 'icon192.png']) {
    const dest = path.join(wwwIconsDir, target);
    if (masterIcon !== dest) fs.copyFileSync(masterIcon, dest);
  }
  console.log('[Nexora Prepare] Master icon synced to www/assets/icons/');
}

// 5. Synchronize with Android Native project structure if present
const androidMain = path.join(root, 'android', 'app', 'src', 'main');
if (fs.existsSync(androidMain)) {
  const xmlLocations = [
    path.join(androidMain, 'res', 'drawable', 'ic_launcher_foreground.xml'),
    path.join(androidMain, 'res', 'drawable-v24', 'ic_launcher_foreground.xml')
  ];
  xmlLocations.forEach((f) => {
    if (fs.existsSync(f)) fs.rmSync(f, { force: true });
  });

  const valuesDir = path.join(androidMain, 'res', 'values');
  if (fs.existsSync(valuesDir)) {
    fs.writeFileSync(path.join(valuesDir, 'ic_launcher_background.xml'),
      '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#08090C</color>\n</resources>', 'utf8');
  }

  const drawableDir = path.join(androidMain, 'res', 'drawable');
  if (fs.existsSync(drawableDir)) {
    fs.writeFileSync(path.join(drawableDir, 'ic_launcher_foreground_inset.xml'),
      '<?xml version="1.0" encoding="utf-8"?>\n<inset xmlns:android="http://schemas.android.com/apk/res/android"\n    android:drawable="@mipmap/ic_launcher_foreground"\n    android:inset="16%" />\n', 'utf8');
  }

  const anyDpiDir = path.join(androidMain, 'res', 'mipmap-anydpi-v26');
  if (fs.existsSync(anyDpiDir)) {
    const adaptiveXml = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@color/ic_launcher_background"/>\n    <foreground android:drawable="@drawable/ic_launcher_foreground_inset"/>\n</adaptive-icon>\n';
    fs.writeFileSync(path.join(anyDpiDir, 'ic_launcher.xml'), adaptiveXml, 'utf8');
    fs.writeFileSync(path.join(anyDpiDir, 'ic_launcher_round.xml'), adaptiveXml, 'utf8');
  }

  if (masterIcon) {
    const mipmapDirs = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxhdpi'];
    mipmapDirs.forEach((dirName) => {
      const targetDir = path.join(androidMain, 'res', dirName);
      if (fs.existsSync(targetDir)) {
        fs.copyFileSync(masterIcon, path.join(targetDir, 'ic_launcher.png'));
        fs.copyFileSync(masterIcon, path.join(targetDir, 'ic_launcher_round.png'));
        fs.copyFileSync(masterIcon, path.join(targetDir, 'ic_launcher_foreground.png'));
      }
    });
  }

  const oldFocusFlowJava = path.join(androidMain, 'java', 'com', 'focusflow');
  if (fs.existsSync(oldFocusFlowJava)) {
    fs.rmSync(oldFocusFlowJava, { recursive: true, force: true });
  }

  copyRecursive(path.join(root, 'android-native', 'java'), path.join(androidMain, 'java', 'com', 'nexora', 'app'));
  copyRecursive(path.join(root, 'android-native', 'res'), path.join(androidMain, 'res'));

  const manifestSrc = path.join(root, 'android-native', 'AndroidManifest.xml');
  if (fs.existsSync(manifestSrc)) {
    fs.copyFileSync(manifestSrc, path.join(androidMain, 'AndroidManifest.xml'));
  }
}

console.log('[Nexora Prepare] www bundle and native Android assets synchronized cleanly.');
