import React, { React, { useState, useEffect } } from 'react';
;
import { useAuth } from '@/contexts/useAuth';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Switch from '@/components/forms/Switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Moon, Sun, Bell, Globe, Shield, AlertTriangle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Helmet } from 'react-helmet-async';
const SettingsPage = () => {
  const { user, updateUserPreferences, loading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState({
    theme: 'system',
    notifications: {
      email: true,
      push: true,
      sounds: true,
    },
    language: 'pt-BR',
    timezone: 'America/Sao_Paulo',
  });

  const { toast } = useToast();

  // Load user preferences on mount
  useEffect(() => {
    if (user?.user_metadata?.preferences) {
      setSettings(prev => ({
        ...prev,
        ...user.user_metadata.preferences,
      }));
    }
  }, [user]);

  // Handle setting changes
  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  // Handle notification setting changes
  const handleNotificationChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value,
      },
    }));
  };

  // Save settings
  const saveSettings = async () => {
    setIsLoading(true);

    try {
      await updateUserPreferences(settings);

      // Apply theme immediately
      if (settings.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else if (settings.theme === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        // System preference
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }

      toast({
        title: 'Configurações salvas',
        description: 'Suas preferências foram atualizadas com sucesso.',
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: 'Erro ao salvar configurações',
        description: 'Ocorreu um erro ao tentar salvar suas configurações. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <Helmet>
        <title>Configurações | Fontenele Log</title>
      </Helmet>

      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Configurações</h1>
            <p className="text-muted-foreground">
              Gerencie suas preferências e configurações de conta
            </p>
          </div>

          <Separator />

          {/* Theme Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                {settings.theme === 'dark' ? (
                  <Moon className="h-5 w-5 mr-2" />
                ) : settings.theme === 'light' ? (
                  <Sun className="h-5 w-5 mr-2" />
                ) : (
                  <Globe className="h-5 w-5 mr-2" />
                )}
                Aparência
              </CardTitle>
              <CardDescription>
                Personalize a aparência do sistema.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="theme">Tema</Label>
                    <p className="text-sm text-muted-foreground">
                      Escolha entre os temas claro, escuro ou siga a preferência do seu sistema.
                    </p>
                  </div>
                  <Select
                    value={settings.theme}
                    onValueChange={(value) => handleSettingChange('theme', value)}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Selecione um tema" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Claro</SelectItem>
                      <SelectItem value="dark">Escuro</SelectItem>
                      <SelectItem value="system">Sistema</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Notificações
              </CardTitle>
              <CardDescription>
                Controle como você recebe notificações.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-notifications">Notificações por E-mail</Label>
                  <p className="text-sm text-muted-foreground">
                    Receba notificações importantes por e-mail.
                  </p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={settings.notifications.email}
                  onCheckedChange={(checked) => handleNotificationChange('email', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="push-notifications">Notificações Push</Label>
                  <p className="text-sm text-muted-foreground">
                    Receba notificações em tempo real no seu navegador.
                  </p>
                </div>
                <Switch
                  id="push-notifications"
                  checked={settings.notifications.push}
                  onCheckedChange={(checked) => handleNotificationChange('push', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="sounds">Efeitos Sonoros</Label>
                  <p className="text-sm text-muted-foreground">
                    Ative os efeitos sonoros do sistema.
                  </p>
                </div>
                <Switch
                  id="sounds"
                  checked={settings.notifications.sounds}
                  onCheckedChange={(checked) => handleNotificationChange('sounds', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Language & Region */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Globe className="h-5 w-5 mr-2" />
                Idioma e Região
              </CardTitle>
              <CardDescription>
                Configure o idioma e o fuso horário.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="language">Idioma</Label>
                <Select
                  value={settings.language}
                  onValueChange={(value) => handleSettingChange('language', value)}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Selecione um idioma" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                    <SelectItem value="pt-PT">Português (Portugal)</SelectItem>
                    <SelectItem value="en-US">English (US)</SelectItem>
                    <SelectItem value="es-ES">Español</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">Fuso Horário</Label>
                <Select
                  value={settings.timezone}
                  onValueChange={(value) => handleSettingChange('timezone', value)}
                >
                  <SelectTrigger className="w-[300px]">
                    <SelectValue placeholder="Selecione um fuso horário" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/Sao_Paulo">Brasília (GMT-03:00)</SelectItem>
                    <SelectItem value="America/Manaus">Manaus (GMT-04:00)</SelectItem>
                    <SelectItem value="America/Rio_Branco">Rio Branco (GMT-05:00)</SelectItem>
                    <SelectItem value="America/Noronha">Fernando de Noronha (GMT-02:00)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Privacy & Security */}
          <Card className="border-red-200 dark:border-red-900/50">
            <CardHeader>
              <CardTitle className="flex items-center text-red-600 dark:text-red-400">
                <Shield className="h-5 w-5 mr-2" />
                Privacidade e Segurança
              </CardTitle>
              <CardDescription>
                Controle suas configurações de privacidade e segurança.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg border border-red-200 dark:border-red-900/50 p-4 bg-red-50/50 dark:bg-red-900/10">
                <div className="flex">
                  <AlertTriangle className="h-5 w-5 text-red-500 dark:text-red-400 mt-0.5 mr-2 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-red-800 dark:text-red-200">Sessões Ativas</h4>
                    <p className="text-sm text-red-600 dark:text-red-400">
                      Visualize e gerencie os dispositivos conectados à sua conta.
                    </p>
                    <Button variant="outline" size="sm" className="mt-2 text-red-600 border-red-300 dark:border-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30">
                      Gerenciar Sessões
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center p-4 rounded-lg border">
                <div>
                  <h4 className="font-medium">Autenticação de Dois Fatores (2FA)</h4>
                  <p className="text-sm text-muted-foreground">
                    Adicione uma camada extra de segurança à sua conta.
                  </p>
                </div>
                <Button variant="outline">
                  Configurar 2FA
                </Button>
              </div>

              <div className="flex justify-between items-center p-4 rounded-lg border">
                <div>
                  <h4 className="font-medium">Exportar Dados</h4>
                  <p className="text-sm text-muted-foreground">
                    Baixe uma cópia dos seus dados pessoais.
                  </p>
                </div>
                <Button variant="outline">
                  Solicitar Exportação
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button
              onClick={saveSettings}
              disabled={isLoading}
              className="w-full sm:w-auto"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar Alterações'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
