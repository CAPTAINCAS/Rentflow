const fs = require('fs');
const file = '/home/fidel/Desktop/Rentflow/frontend/components/app-shell.tsx';
let content = fs.readFileSync(file, 'utf8');

// Fix line 134 - "We couldn't check"
let idx = content.indexOf("We couldn't check");
if (idx !== -1) {
  content = content.substring(0, idx+6) + '&' + 'apos;' + content.substring(idx+7);
  console.log('Fixed line 134');
}

// Fix line 158 - "This view isn't available"
idx = content.indexOf("This view isn't available");
if (idx !== -1) {
  content = content.substring(0, idx+11) + '&' + 'apos;' + content.substring(idx+12);
  console.log('Fixed "This view isn\'t"');
}

// Fix line 158 - "You're signed in"
idx = content.indexOf("You're signed in");
if (idx !== -1) {
  content = content.substring(0, idx+3) + '&' + 'apos;' + content.substring(idx+4);
  console.log('Fixed "You\'re signed in"');
}

fs.writeFileSync(file, content);
console.log('Done');
