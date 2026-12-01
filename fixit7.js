const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');

// Convert literal apostrophe to HTML entity
content = content.replace("couldn't check", "couldn't check");
content = content.replace("isn't available", "isn't available");

fs.writeFileSync(file, content);
console.log('Fixed');