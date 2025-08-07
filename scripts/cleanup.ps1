# Cleanup script for problematic npm dependencies

# Remove node_modules and package-lock.json
Write-Host "🔧 Cleaning up node_modules and package-lock.json..."
Remove-Item -Path node_modules -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path package-lock.json -Force -ErrorAction SilentlyContinue

# Install dependencies with --legacy-peer-deps
Write-Host "📦 Reinstalling dependencies..."
npm install --legacy-peer-deps

# List problematic packages
$problematicPackages = @('inflight', 'fstream', 'rimraf@2', 'glob@7', 'sourcemap-codec@1.4')

Write-Host "🔍 Checking for problematic packages..."
foreach ($pkg in $problematicPackages) {
    $result = npm ls $pkg 2>&1
    if ($result -like "*empty*") {
        Write-Host "✅ No instances of $pkg found"
    } else {
        Write-Host "⚠️ Found instances of $pkg:"
        Write-Host $result
    }
}

Write-Host "✅ Cleanup complete!"
