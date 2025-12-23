const fs = require('fs');
const path = require('path');

const BATCH_SIZE = 10;
const startIndex = parseInt(process.argv[2] || '0', 10);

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
  '.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg',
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

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

console.log('='.repeat(80));
console.log('PROJECT FILE EXPORT SCRIPT');
console.log('='.repeat(80));
console.log();

const projectRoot = process.cwd();
console.log(`Project Root: ${projectRoot}`);
console.log();

const allFiles = getAllFiles(projectRoot);
console.log(`Total files found: ${allFiles.length}`);
console.log(`Starting from index: ${startIndex}`);
console.log(`Batch size: ${BATCH_SIZE}`);
console.log();

const endIndex = Math.min(startIndex + BATCH_SIZE, allFiles.length);
const filesToProcess = allFiles.slice(startIndex, endIndex);

console.log(`Processing files ${startIndex + 1} to ${endIndex} of ${allFiles.length}`);
console.log('='.repeat(80));
console.log();

filesToProcess.forEach((filePath, idx) => {
  const currentIndex = startIndex + idx;
  const relativePath = path.relative(projectRoot, filePath);
  const stats = fs.statSync(filePath);
  const fileSize = formatFileSize(stats.size);

  console.log(`[INDEX ${currentIndex}] ${relativePath}`);
  console.log(`Size: ${fileSize}`);
  console.log('-'.repeat(80));

  if (isBinaryFile(filePath)) {
    console.log('[BINARY FILE - Content not displayed]');
  } else {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      console.log(content);
    } catch (error) {
      console.log(`[ERROR READING FILE: ${error.message}]`);
    }
  }

  console.log();
  console.log('='.repeat(80));
  console.log();
});

console.log('BATCH COMPLETE');
console.log(`Processed: ${endIndex} / ${allFiles.length} files`);

if (endIndex < allFiles.length) {
  console.log();
  console.log(`To continue, run: node export-project.js ${endIndex}`);
} else {
  console.log();
  console.log('ALL FILES PROCESSED!');
}
