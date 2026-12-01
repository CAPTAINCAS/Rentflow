const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');
const search = 'cou' + '&' + 'apos;' + 'dn';
const replace = 'couldn' + '&' + 'apos;' + 't';
content = content.replace(search, replace);
fs.writeFileSync(file, content);
console.log('Fixed');