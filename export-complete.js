const fs = require('fs');
const path = require('path');

const excludeDirs = [
  'node_modules',
  '.expo',
  '.git',
  'dist',
  'build',
  '.next',
  'coverage'
];

const excludeFiles = [
  'bun.lock',
  'package-lock.json',
  'yarn.lock',
  '.DS_Store'
];

const binaryExtensions = [
  '.png', '.jpg', '.jpeg', '.gif', '.ico',
  '.woff', '.woff2', '.ttf', '.eot',
  '.mp4', '.webm', '.mp3', '.wav',
  '.zip', '.tar', '.gz'
];

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const filePath = path.join(dirPath, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      if (!excludeDirs.includes(file)) {
        arrayOfFiles = getAllFiles(filePath, arrayOfFiles);
      }
    } else {
      if (!excludeFiles.includes(file)) {
        arrayOfFiles.push(filePath);
      }
    }
  });

  return arrayOfFiles;
}

function isBinaryFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return binaryExtensions.includes(ext);
}

console.log('================================================================================');
console.log('UNNAMED FITNESS TRACKING DEMO APP - COMPLETE PROJECT EXPORT');
console.log('================================================================================');
console.log('Export Date:', new Date().toISOString());
console.log();

const projectRoot = process.cwd();
const allFiles = getAllFiles(projectRoot);

console.log(`Total files: ${allFiles.length}`);
console.log();
console.log('================================================================================');
console.log();

allFiles.forEach((filePath, idx) => {
  const relativePath = path.relative(projectRoot, filePath);
  const stats = fs.statSync(filePath);

  console.log(`FILE #${idx + 1}: ${relativePath}`);
  console.log(`Size: ${stats.size} bytes`);
  console.log('--------------------------------------------------------------------------------');

  if (isBinaryFile(filePath)) {
    console.log('[BINARY FILE]');
  } else {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      console.log(content);
    } catch (error) {
      console.log(`[ERROR: ${error.message}]`);
    }
  }

  console.log();
  console.log('================================================================================');
  console.log();
});

console.log('EXPORT COMPLETE - ALL FILES PROCESSED');
console.log(`Total: ${allFiles.length} files`);
