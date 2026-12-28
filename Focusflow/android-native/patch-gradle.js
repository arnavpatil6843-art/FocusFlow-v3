const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const appBuildGradle = path.join(root, 'android', 'app', 'build.gradle');

if (fs.existsSync(appBuildGradle)) {
  let content = fs.readFileSync(appBuildGradle, 'utf8');

  // Ensure androidx.appcompat and core dependencies are present
  if (!content.includes('androidx.appcompat:appcompat')) {
    content = content.replace(
      /dependencies\s*\{/,
      'dependencies {\n    implementation "androidx.appcompat:appcompat:1.6.1"\n    implementation "androidx.core:core:1.12.0"'
    );
  }

  // Ensure noCompress for all offline AI models, audio, and exercise media
  if (!content.includes('noCompress')) {
    const noCompressBlock = `
    androidResources {
        noCompress += ["mp4", "webm", "onnx", "wasm", "task", "gz", "woff2", "mjs", "json"]
    }
`;
    content = content.replace(/android\s*\{/, 'android {' + noCompressBlock);
  }

  fs.writeFileSync(appBuildGradle, content, 'utf8');
  console.log('[patch-gradle] build.gradle successfully patched for Nexora.');
} else {
  console.log('[patch-gradle] android/app/build.gradle not found yet. Skipping.');
}
