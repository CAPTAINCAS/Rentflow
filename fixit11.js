const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');

// The file has: isn't't (entity + t + apostrophe + t)
// We need to replace with: isn't (entity + t)
const entity = String.fromCharCode(0x26) + "apos" + String.fromCharCode(0x3b); // '
const apostrophe = String.fromCharCode(0x27); // '

// Pattern: isn + entity + t + apostrophe + t + " available"
const pattern2 = "isn" + entity + "t" + apostrophe + "t available";
const replacement2 = "isn" + entity + "t available";

console.log('Pattern2 bytes:', Buffer.from(pattern2).toString('hex'));
console.log('Replacement2 bytes:', Buffer.from(replacement2).toString('hex'));

// Check what's in the file
const idx = content.indexOf('isn');
const filePattern = content.substring(idx, idx + 20);
console.log('File pattern bytes:', Buffer.from(filePattern).toString('hex'));

content = content.replace(pattern2, replacement2);

fs.writeFileSync(file, content);
console.log('Fixed');