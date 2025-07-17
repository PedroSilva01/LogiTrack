@echo off
echo Atualizando importações do useAuth...

:: Substituir imports em arquivos específicos
powershell -Command "(Get-Content 'src\pages\VehicleDetails.jsx') -replace 'from ''@/contexts/SupabaseAuthContext''', 'from "@/contexts/useAuth"' | Set-Content 'src\pages\VehicleDetails.jsx'"
powershell -Command "(Get-Content 'src\pages\Users.jsx') -replace 'from ''@/contexts/SupabaseAuthContext''', 'from "@/contexts/useAuth"' | Set-Content 'src\pages\Users.jsx'"
powershell -Command "(Get-Content 'src\pages\SignUpPage.jsx') -replace 'from ''@/contexts/SupabaseAuthContext''', 'from "@/contexts/useAuth"' | Set-Content 'src\pages\SignUpPage.jsx'"

echo Importações atualizadas com sucesso!
pause
