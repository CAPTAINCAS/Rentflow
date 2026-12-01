const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');
content = content.replace('isn' + '&' + 'apos;' + 't' + '&' + 'apos;' + 't', 'isn' + '&' + 'apos;' + 't');
fs.writeFileSync(file, content);
console.log('Fixed This view double replacement');