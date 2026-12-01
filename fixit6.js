const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');

// Fix the duplicate "check" and convert literal apostrophe to entity
content = content.replace("couldn't check check", "couldn't check");
content = content.replace("isn't available", "isn't available");

fs.writeFileSync(file, content);
console.log('Fixed');