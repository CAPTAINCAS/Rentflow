const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');

// The exact strings in the file
content = content.replace('couldn'\'t', 'couldn't');
content = content.replace('isn'\'t', 'isn't');

fs.writeFileSync(file, content);
console.log('Fixed');
