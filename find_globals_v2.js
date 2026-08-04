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
            let inMethod = false;
            let bracketCount = 0;

            lines.forEach((line, index) => {
                const trimmed = line.trim();

                // Track if we are inside a method
                if (trimmed.includes('{')) {
                    const opens = (trimmed.match(/\{/g) || []).length;
                    const closes = (trimmed.match(/\}/g) || []).length;
                    if (bracketCount === 1 && opens > closes) {
                        inMethod = true;
                    }
                    bracketCount += opens - closes;
                } else if (trimmed.includes('}')) {
                    const closes = (trimmed.match(/\}/g) || []).length;
                    const opens = (trimmed.match(/\{/g) || []).length;
                    bracketCount += opens - closes;
                    if (bracketCount === 1) {
                        inMethod = false;
                    }
                }

                // If we are at bracketLevel 1 (class level) and not in a method, 
                // and use this.globals.
                if (bracketCount === 1 && !inMethod && line.includes('this.globals.')) {
                    console.log(`${fullPath}:${index + 1}: ${trimmed}`);
                }
            });
        }
    }
}

findGlobalsIssues('src/app');
