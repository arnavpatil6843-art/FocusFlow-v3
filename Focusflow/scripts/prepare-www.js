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

// 1. Clean and prepare www folder
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

['index.html', 'manifest.json', 'sw.js'].forEach((f) => {
  const p = path.join(root, f);
  if (fs.existsSync(p)) fs.copyFileSync(p, path.join(www, f));
});
['css', 'js', 'assets'].forEach((d) => copyRecursive(path.join(root, d), path.join(www, d)));

// 2. Normalize JS filenames inside www/js/
const wwwJs = path.join(www, 'js');
if (fs.existsSync(wwwJs)) {
  const caseMap = {
    'firebaseconfig.js': 'firebaseConfig.js',
    'stylestudio.js': 'styleStudio.js',
    'Sync.js': 'sync.js',
    'notification.js': 'notifications.js'
  };
  for (const file of fs.readdirSync(wwwJs)) {
    const target = caseMap[file] || caseMap[file.toLowerCase()];
    if (target && file !== target && !fs.existsSync(path.join(wwwJs, target))) {
      fs.copyFileSync(path.join(wwwJs, file), path.join(wwwJs, target));
    }
  }
}

// 3. Auto-detect master Gold Emblem (supports hyphenated and non-hyphenated)
const possibleIconNames = [
  'icon512.png', 'icon-512.png', 'icon192.png', 'icon-192.png',
  'icon512.jpg', 'icon-512.jpg', 'icon.png', 'logo.png'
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
  console.log(`[Icon Detector] Using master gold icon: ${masterIcon}`);
  fs.copyFileSync(masterIcon, path.join(iconsDir, 'icon-512.png'));
  fs.copyFileSync(masterIcon, path.join(iconsDir, 'icon-192.png'));
  fs.copyFileSync(masterIcon, path.join(iconsDir, 'icon512.png'));
  fs.copyFileSync(masterIcon, path.join(iconsDir, 'icon192.png'));

  const wwwIconsDir = path.join(www, 'assets', 'icons');
  if (fs.existsSync(wwwIconsDir)) {
    fs.copyFileSync(masterIcon, path.join(wwwIconsDir, 'icon-512.png'));
    fs.copyFileSync(masterIcon, path.join(wwwIconsDir, 'icon-192.png'));
    fs.copyFileSync(masterIcon, path.join(wwwIconsDir, 'icon512.png'));
    fs.copyFileSync(masterIcon, path.join(wwwIconsDir, 'icon192.png'));
  }
}

// 4. Configure Android native directories and generate 16% Inset for Adaptive Icons
const androidMain = path.join(root, 'android', 'app', 'src', 'main');
if (fs.existsSync(androidMain)) {
  // Purge duplicate raw vector XML files
  const xmlLocations = [
    path.join(androidMain, 'res', 'drawable', 'ic_launcher_foreground.xml'),
    path.join(androidMain, 'res', 'drawable-v24', 'ic_launcher_foreground.xml')
  ];
  xmlLocations.forEach((f) => {
    if (fs.existsSync(f)) fs.rmSync(f, { force: true });
  });

  // Set background to Champagne Gold (#C5A57E)
  const valuesDir = path.join(androidMain, 'res', 'values');
  if (fs.existsSync(valuesDir)) {
    const bgFile = path.join(valuesDir, 'ic_launcher_background.xml');
    fs.writeFileSync(bgFile, '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#C5A57E</color>\n</resources>', 'utf8');

    const colorsFile = path.join(valuesDir, 'colors.xml');
    if (fs.existsSync(colorsFile)) {
      let colors = fs.readFileSync(colorsFile, 'utf8');
      colors = colors.replace(/<color name="ic_launcher_background">[^<]+<\/color>/, '<color name="ic_launcher_background">#C5A57E</color>');
      fs.writeFileSync(colorsFile, colors, 'utf8');
    }
  }

  // Create an Inset Drawable (16% padding): Prevents Android Launcher from zooming/cropping outer icons
  const drawableDir = path.join(androidMain, 'res', 'drawable');
  if (fs.existsSync(drawableDir)) {
    const insetXml = '<?xml version="1.0" encoding="utf-8"?>\n<inset xmlns:android="http://schemas.android.com/apk/res/android"\n    android:drawable="@mipmap/ic_launcher_foreground"\n    android:inset="16%" />\n';
    fs.writeFileSync(path.join(drawableDir, 'ic_launcher_foreground_inset.xml'), insetXml, 'utf8');
  }

  // Update Adaptive Icon XML to use the un-zoomed inset drawable
  const anyDpiDir = path.join(androidMain, 'res', 'mipmap-anydpi-v26');
  if (fs.existsSync(anyDpiDir)) {
    const adaptiveXml = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@color/ic_launcher_background"/>\n    <foreground android:drawable="@drawable/ic_launcher_foreground_inset"/>\n</adaptive-icon>\n';
    fs.writeFileSync(path.join(anyDpiDir, 'ic_launcher.xml'), adaptiveXml, 'utf8');
    fs.writeFileSync(path.join(anyDpiDir, 'ic_launcher_round.xml'), adaptiveXml, 'utf8');
  }

  // Copy PNG to all mipmap resolution buckets
  if (masterIcon) {
    const mipmapDirs = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi'];
    mipmapDirs.forEach((dirName) => {
      const targetDir = path.join(androidMain, 'res', dirName);
      if (fs.existsSync(targetDir)) {
        fs.copyFileSync(masterIcon, path.join(targetDir, 'ic_launcher.png'));
        fs.copyFileSync(masterIcon, path.join(targetDir, 'ic_launcher_round.png'));
        fs.copyFileSync(masterIcon, path.join(targetDir, 'ic_launcher_foreground.png'));
      }
    });

    if (fs.existsSync(drawableDir)) {
      fs.copyFileSync(masterIcon, path.join(drawableDir, 'ic_launcher_foreground.png'));
    }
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

  if (fs.existsSync(valuesDir)) {
    const stringsFile = path.join(valuesDir, 'strings.xml');
    let content = fs.existsSync(stringsFile)
      ? fs.readFileSync(stringsFile, 'utf8')
      : '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="app_name">Nexora</string>\n    <string name="title_activity_main">Nexora</string>\n    <string name="package_name">com.nexora.app</string>\n    <string name="custom_url_scheme">com.nexora.app</string>\n</resources>';

    const requiredStrings = {
      shortcut_add_task: 'New Task',
      shortcut_start_focus: 'Start Focus',
      shortcut_log_workout: 'Log Workout',
      shortcut_open_style: 'AI StyleStudio'
    };

    for (const [key, val] of Object.entries(requiredStrings)) {
      if (!content.includes(`name="${key}"`)) {
        content = content.replace('</resources>', `    <string name="${key}">${val}</string>\n</resources>`);
      }
    }
    fs.writeFileSync(stringsFile, content, 'utf8');
  }
}

console.log('Nexora www assets and un-zoomed 16% inset icon prepared.');
