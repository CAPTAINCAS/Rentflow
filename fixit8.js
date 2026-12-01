const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');

// The file has literal apostrophe (0x27)
// We need to replace with ' (0x26 0x61 0x70 0x6f 0x73 0x3b)
// Build the replacement using character codes
const apostrophe = String.fromCharCode(0x27); // '
const entity = "'"; // This will be literal & a p o s ; in the string

// Find the pattern with literal apostrophe
const pattern1 = "couldn" + apostrophe + "t check";
const replacement1 = "couldn" + entity + "t check";

const pattern2 = "isn" + apostrophe + "t available";
const replacement2 = "isn" + entity + "t available";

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