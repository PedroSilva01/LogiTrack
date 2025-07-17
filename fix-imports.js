const fs = require('fs');
const path = require('path');

// Lista de arquivos para atualizar
const filesToUpdate = [
  'src/pages/SettingsPage.jsx',
  'src/pages/ResetPasswordPage.jsx',
  'src/pages/ProfilePage.jsx',
  'src/pages/Profile.jsx',
  'src/pages/PenaltiesPage.jsx',
  'src/pages/NotificationsPage.jsx',
  'src/pages/Maintenance.jsx',
  'src/pages/LinkVehicle.jsx',
  'src/pages/ForgotPasswordPage.jsx',
  'src/pages/EditVehicle.jsx',
  'src/pages/DriverDetail.jsx',
  'src/pages/ContractsPage.jsx',
  'src/pages/Cars.jsx',
  'src/pages/BusinessIntelligence.jsx',
  'src/pages/AddVehicle.jsx',
  'src/layouts/AuthLayout.jsx',
  'src/AppRouter.jsx',
  'src/AppContent.jsx',
  'src/App.routes.jsx',
  'src/App.old.jsx',
  'src/components/vehicles/VehicleImplements.jsx',
  'src/components/vehicles/AddVehicleForm.jsx',
  'src/components/UserMenu.jsx',
  'src/components/user/UserMenu.jsx',
  'src/components/settings/SlaManager.jsx',
  'src/components/routing/PublicRoute.jsx',
  'src/components/routing/ProtectedRoute.jsx',
  'src/components/routing/AppRouter.jsx',
  'src/components/ProtectedRoute.jsx',
  'src/components/MobileHeader.jsx',
  'src/components/maintenance/AddMaintenanceDialog.jsx',
  'src/components/layout/Header.jsx',
  'src/components/drivers/EditDriverProfileDialog.jsx',
  'src/components/drivers/AddDriverDocumentDialog.jsx',
  'src/components/documents/UploadDocumentDialog.jsx',
  'src/components/AppContent.jsx'
];

function updateFile(filePath) {
  try {
    const fullPath = path.resolve(process.cwd(), filePath);
    if (!fs.existsSync(fullPath)) {
      console.log(`Arquivo não encontrado: ${filePath}`);
      return false;
    }

    let content = fs.readFileSync(fullPath, 'utf8');
    const originalContent = content;

    // Atualizar importações de useAuth
    content = content.replace(
      /from ['"]@?[./]*contexts\/SupabaseAuthContext['"]/g,
      'from "@/contexts/useAuth"'
    );

    // Atualizar importações de AuthProvider
    content = content.replace(
      /from ['"]@?[./]*contexts\/SupabaseAuthContext['"]/g,
      'from "@/contexts/SupabaseAuthContext"'
    );

    if (content !== originalContent) {
      fs.writeFileSync(fullPath, content, 'utf8');
      console.log(`✅ Atualizado: ${filePath}`);
      return true;
    }
    
    console.log(`ℹ️  Nenhuma alteração necessária: ${filePath}`);
    return false;
  } catch (error) {
    console.error(`❌ Erro ao processar ${filePath}:`, error.message);
    return false;
  }
}

// Executar as atualizações
console.log('🚀 Iniciando atualização de imports...');
let updatedCount = 0;

filesToUpdate.forEach(filePath => {
  if (updateFile(filePath)) {
    updatedCount++;
  }
});

console.log(`\n✅ Concluído! ${updatedCount} arquivos foram atualizados.`);
