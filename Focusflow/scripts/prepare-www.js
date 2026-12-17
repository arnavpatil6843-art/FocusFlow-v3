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

// 3. Configure Android native directories and overwrite launcher icons with the new Gold Emblem
const androidMain = path.join(root, 'android', 'app', 'src', 'main');
if (fs.existsSync(androidMain)) {
  const iconSource = path.join(root, 'assets', 'icons', 'icon-512.png');
  const icon192Source = path.join(root, 'assets', 'icons', 'icon-192.png');
  const masterIcon = fs.existsSync(iconSource) ? iconSource : (fs.existsSync(icon192Source) ? icon192Source : null);

  // Remove duplicate XML vectors so PNG is used exclusively
  const xmlLocations = [
    path.join(androidMain, 'res', 'drawable', 'ic_launcher_foreground.xml'),
    path.join(androidMain, 'res', 'drawable-v24', 'ic_launcher_foreground.xml')
  ];
  xmlLocations.forEach((f) => {
    if (fs.existsSync(f)) fs.rmSync(f, { force: true });
  });

  // FIX ANDROID APP DRAWER WHITE BOX: Match the adaptive icon background to the emblem's Champagne Bronze tone (#C8A985)
  const valuesDir = path.join(androidMain, 'res', 'values');
  if (fs.existsSync(valuesDir)) {
    const bgFile = path.join(valuesDir, 'ic_launcher_background.xml');
    const bgXml = '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#C8A985</color>\n</resources>';
    fs.writeFileSync(bgFile, bgXml, 'utf8');

    const colorsFile = path.join(valuesDir, 'colors.xml');
    if (fs.existsSync(colorsFile)) {
      let colors = fs.readFileSync(colorsFile, 'utf8');
      colors = colors.replace(/<color name="ic_launcher_background">[^<]+<\/color>/, '<color name="ic_launcher_background">#C8A985</color>');
      fs.writeFileSync(colorsFile, colors, 'utf8');
    }
  }

  // Copy emblem into all mipmap resolution buckets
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

    const drawableDir = path.join(androidMain, 'res', 'drawable');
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

console.log('Nexora www assets and Champagne Gold icon prepared.');
