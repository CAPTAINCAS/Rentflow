const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');

// Build the entity manually: & a p o s ;
const entity = String.fromCharCode(0x26) + "apos" + String.fromCharCode(0x3b); // '
const apostrophe = String.fromCharCode(0x27); // '

console.log('Entity bytes:', Buffer.from(entity).toString('hex'));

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