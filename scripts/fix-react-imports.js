const fs = require('fs');
const path = require('path');

const fixReactImport = (filePath) => {
    try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const fixedContent = content.replace(/import React, { React, {/g, 'import React, {');
        if (content !== fixedContent) {
            fs.writeFileSync(filePath, fixedContent, 'utf-8');
            console.log(`Fixed import in: ${path.relative(process.cwd(), filePath)}`);
        }
    } catch (error) {
        console.error(`Error processing ${filePath}: ${error.message}`);
    }
};

const searchDirectory = path.join(__dirname, '../src');

// Find all .tsx and .ts files
const files = [];
const walk = (dir) => {
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            walk(fullPath);
        } else if (stat.isFile() && (item.endsWith('.tsx') || item.endsWith('.ts'))) {
            files.push(fullPath);
        }
    }
};

walk(searchDirectory);

// Process each file
files.forEach(fixReactImport);

console.log('Finished fixing React imports');
