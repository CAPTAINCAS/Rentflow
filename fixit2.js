const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');

// Use regex with global flag
content = content.replace(/couldn''t/g, "couldn't");
content = content.replace(/isn''t/g, "isn't");

fs.writeFileSync(file, content);
console.log('Fixed');