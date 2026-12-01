const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');
content = content.replace('i' + '&' + 'apos;' + 'n', 'isn' + '&' + 'apos;' + 't');
fs.writeFileSync(file, content);
console.log('Fixed This view');