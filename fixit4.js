const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');

// Check what the pattern actually is
const pattern1 = "couldn" + "'" + "'t";
console.log('Pattern1 bytes:', Buffer.from(pattern1).toString('hex'));

// Check what's in the file
const idx = content.indexOf('couldn');
const filePattern = content.substring(idx, idx + 15);
console.log('File pattern bytes:', Buffer.from(filePattern).toString('hex'));

// Try direct replacement with the exact bytes from file
content = content.replace(filePattern, "couldn't check");

fs.writeFileSync(file, content);
console.log('Fixed');