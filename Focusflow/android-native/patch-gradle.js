const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const rootBuildGradle = path.join(root, 'android', 'build.gradle');
const variablesGradle = path.join(root, 'android', 'variables.gradle');
const appBuildGradle = path.join(root, 'android', 'app', 'build.gradle');
const NO_COMPRESS_LIST = '["mp4", "webm", "onnx", "wasm", "task", "gz", "woff2", "mjs", "json", "lottie", "bin", "gguf", "tokens", "txt"]';

if (!fs.existsSync(appBuildGradle)) {
  console.log('[patch-gradle] android/app/build.gradle not found yet. Skipping.');
  process.exit(0);
}

// 0. Ensure mavenCentral() is present in android/build.gradle
if (fs.existsSync(rootBuildGradle)) {
  let rootContent = fs.readFileSync(rootBuildGradle, 'utf8');
  if (!rootContent.includes('mavenCentral()')) {
    rootContent = rootContent.replace(
      /repositories\s*\{/g,
      'repositories {\n        mavenCentral()'
    );
    fs.writeFileSync(rootBuildGradle, rootContent, 'utf8');
  }
}

// 0b. Bump minSdkVersion to 24 (required by llama-android:0.1.1; Galaxy F23 5G is API 31+)
if (fs.existsSync(variablesGradle)) {
  let varsContent = fs.readFileSync(variablesGradle, 'utf8');
  varsContent = varsContent.replace(/minSdkVersion\s*=\s*\d+/g, (m) => {
    const val = parseInt(m.split('=')[1].trim(), 10);
    return val < 24 ? 'minSdkVersion = 24' : m;
  });
  fs.writeFileSync(variablesGradle, varsContent, 'utf8');
}

let content = fs.readFileSync(appBuildGradle, 'utf8');
content = content.replace(/minSdkVersion\s+\d+/g, (m) => {
  const val = parseInt(m.replace(/[^\d]/g, ''), 10);
  return val < 24 ? 'minSdkVersion 24' : m;
});

// 1. Ensure core AndroidX, Sherpa-ONNX, and llama-android dependencies
if (!content.includes('androidx.appcompat:appcompat:')) {
  content = content.replace(
    /dependencies\s*\{/,
    'dependencies {\n    implementation "androidx.appcompat:appcompat:1.6.1"'
  );
}
if (!content.includes('androidx.core:core:')) {
  content = content.replace(
    /dependencies\s*\{/,
    'dependencies {\n    implementation "androidx.core:core:1.12.0"'
  );
}
if (!content.includes('com.bihe0832.android:lib-sherpa-onnx')) {
  content = content.replace(
    /dependencies\s*\{/,
    'dependencies {\n    implementation "com.bihe0832.android:lib-sherpa-onnx:8.6.10"'
  );
}
if (!content.includes('dev.ffmpegkit-maintained:llama-android')) {
  content = content.replace(
    /dependencies\s*\{/,
    'dependencies {\n    implementation "dev.ffmpegkit-maintained:llama-android:0.1.1"'
  );
}

// 1b. Configure arm64-v8a ABI filter for Galaxy F23 5G & lean native libs
if (!content.includes('abiFilters') && /defaultConfig\s*\{/.test(content)) {
  content = content.replace(
    /defaultConfig\s*\{/,
    'defaultConfig {\n        ndk {\n            abiFilters "arm64-v8a"\n        }'
  );
}

// 2. Always enforce full noCompress list (replaces incomplete blocks cleanly)
const noCompressLine = `noCompress += ${NO_COMPRESS_LIST}`;
if (/noCompress\s*\+?=\s*\[[^\]]*\]/.test(content)) {
  content = content.replace(/noCompress\s*\+?=\s*\[[^\]]*\]/, noCompressLine);
} else if (/androidResources\s*\{/.test(content)) {
  content = content.replace(
    /androidResources\s*\{/,
    `androidResources {\n        ${noCompressLine}`
  );
} else {
  const block = `\n    androidResources {\n        ${noCompressLine}\n    }\n`;
  content = content.replace(/android\s*\{/, (m) => m + block);
}

fs.writeFileSync(appBuildGradle, content, 'utf8');
console.log('[patch-gradle] build.gradle patched cleanly with sherpa-onnx, llama-android, arm64-v8a & full noCompress.');
