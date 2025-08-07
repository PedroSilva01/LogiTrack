# Script to update problematic dependencies

Write-Host "🔧 Starting dependency updates..."

# Update problematic packages
Write-Host "📦 Updating exceljs..."
npm install exceljs@latest --legacy-peer-deps

Write-Host "📦 Updating jest..."
npm install jest@latest --legacy-peer-deps

Write-Host "📦 Updating tailwindcss..."
npm install tailwindcss@latest --legacy-peer-deps

Write-Host "📦 Updating workbox-webpack-plugin..."
npm install workbox-webpack-plugin@latest --legacy-peer-deps

Write-Host "✅ Updates complete!"
Write-Host "Running npm audit..."
npm audit
