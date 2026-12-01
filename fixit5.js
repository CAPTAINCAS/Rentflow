const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');

// The file has: couldn''t (literal ' entity)
// In JS, we need to escape the & to get literal '
const pattern1 = "couldn\\''t";
const replacement1 = "couldn\\'t";

const pattern2 = "isn\\''t";
const replacement2 = "isn\\'t";

console.log('Pattern1 bytes:', Buffer.from(pattern1).toString('hex'));
console.log('Replacement1 bytes:', Buffer.from(replacement1).toString('hex'));

// Check what's in the file
const idx = content.indexOf('couldn');
const filePattern = content.substring(idx, idx + 15);
console.log('File pattern bytes:', Buffer.from(filePattern).toString('hex'));

content = content.replace(pattern1, replacement1);
content = content.replace(pattern2, replacement2);

fs.writeFileSync(file, content);
console.log('Fixed');