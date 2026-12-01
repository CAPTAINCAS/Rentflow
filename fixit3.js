const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');

// The actual bytes: couldn + ' + ' + t
// ' = & a p o s ;
// So the pattern is: couldn''t
// Let's use a more explicit approach
const pattern1 = "couldn" + "'" + "'t";
const replacement1 = "couldn" + "'" + "t";

const pattern2 = "isn" + "'" + "'t";
const replacement2 = "isn" + "'" + "t";

console.log('Pattern1:', JSON.stringify(pattern1));
console.log('Replacement1:', JSON.stringify(replacement1));

content = content.replace(pattern1, replacement1);
content = content.replace(pattern2, replacement2);

fs.writeFileSync(file, content);
console.log('Fixed');