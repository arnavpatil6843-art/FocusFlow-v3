
const fs = require('fs');
const path = require('path');

const gradlePath = path.resolve(__dirname, '../android/app/build.gradle');
if (!fs.existsSync(gradlePath)) {
  console.log('app/build.gradle not found yet, skipping patch.');
  process.exit(0);
}

let content = fs.readFileSync(gradlePath, 'utf8');

const extraDeps = `
    implementation 'androidx.biometric:biometric:1.1.0'
    implementation 'com.google.android.gms:play-services-auth:21.2.0'
`;

if (!content.includes('androidx.biometric:biometric')) {
  content = content.replace(/dependencies\s*\{/, `dependencies {\n${extraDeps}`);
}

fs.writeFileSync(gradlePath, content, 'utf8');
console.log('Patched android/app/build.gradle successfully.');
