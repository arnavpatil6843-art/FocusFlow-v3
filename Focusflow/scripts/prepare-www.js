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

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

['index.html', 'manifest.json', 'sw.js'].forEach((f) => {
  const p = path.join(root, f);
  if (fs.existsSync(p)) fs.copyFileSync(p, path.join(www, f));
});
['css', 'js', 'assets'].forEach((d) => copyRecursive(path.join(root, d), path.join(www, d)));

const androidMain = path.join(root, 'android', 'app', 'src', 'main');
if (fs.existsSync(androidMain)) {
  copyRecursive(path.join(root, 'android-native', 'java'), path.join(androidMain, 'java', 'com', 'focusflow', 'app'));
  copyRecursive(path.join(root, 'android-native', 'res'), path.join(androidMain, 'res'));

  const manifestSrc = path.join(root, 'android-native', 'AndroidManifest.xml');
  if (fs.existsSync(manifestSrc)) {
    fs.copyFileSync(manifestSrc, path.join(androidMain, 'AndroidManifest.xml'));
  }

  const gradlePath = path.join(root, 'android', 'app', 'build.gradle');
  if (fs.existsSync(gradlePath)) {
    let gradle = fs.readFileSync(gradlePath, 'utf8');
    const additions = [];
    if (!gradle.includes('androidx.biometric:biometric')) {
      additions.push("    implementation 'androidx.biometric:biometric:1.1.0'");
    }
    if (!gradle.includes('play-services-auth')) {
      additions.push("    implementation 'com.google.android.gms:play-services-auth:21.2.0'");
    }
    if (additions.length > 0) {
      gradle = gradle.replace(/dependencies\s*\{/, `dependencies {\n${additions.join('\n')}`);
      fs.writeFileSync(gradlePath, gradle, 'utf8');
    }
  }
}
console.log('FocusFlow www and android-native assets prepared.');