import fs from 'fs';
const dirs = fs.readdirSync('src/app/api');
dirs.forEach(d => {
    console.log(`Dir: ${d}`);
    console.log(`Codes: ${[...d].map(c => c.charCodeAt(0)).join(',')}`);
});
