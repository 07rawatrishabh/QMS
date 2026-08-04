const fs = require('fs');
const path = require('path');

function findGlobalsIssues(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            findGlobalsIssues(fullPath);
        } else if (file.endsWith('.component.ts')) {
            const content = fs.readFileSync(fullPath, 'utf8');
            const lines = content.split('\n');
            let inClass = false;
            let bracketCount = 0;

            lines.forEach((line, index) => {
                if (line.includes('export class')) {
                    inClass = true;
                }

                if (inClass) {
                    // Primitive check for being inside a property declaration (not inside a method)
                    // If line has '=' and 'this.globals.' and doesn't look like it's inside a function
                    if (line.includes('= this.globals.') && !line.includes('(') && !line.includes('constructor')) {
                        console.log(`${fullPath}:${index + 1}: ${line.trim()}`);
                    }
                }
            });
        }
    }
}

findGlobalsIssues('src/app');
