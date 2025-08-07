const { execSync } = require('child_process');

const problematicPackages = ['inflight', 'fstream', 'rimraf@2', 'glob@7', 'sourcemap-codec@1.4'];

console.log('🔍 Identifying problematic packages...');

problematicPackages.forEach(pkg => {
    try {
        const result = execSync(`npm ls ${pkg} 2>&1`, { encoding: 'utf8' });
        if (result.includes('empty')) {
            console.log(`✅ No instances of ${pkg} found`);
        } else {
            console.log(`⚠️ Found instances of ${pkg}:\n${result}`);
        }
    } catch (error) {
        console.log(`✅ No instances of ${pkg} found`);
    }
});

console.log('\n🔧 Cleaning up node_modules...');
execSync('rm -rf node_modules package-lock.json');

console.log('\n📦 Reinstalling dependencies...');
execSync('npm install');

console.log('\n✅ Cleanup complete!');
