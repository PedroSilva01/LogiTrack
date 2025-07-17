import React, { React, { useState, useEffect } } from 'react';
;
import { useAuth } from '@/contexts/useAuth';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, User, Phone, Building, MapPin, Save, AlertCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Helmet } from 'react-helmet-async';
// Validation schema
const profileSchema = z.object({
  fullName: z.string().min(2, { message: 'Nome deve ter pelo menos 2 caracteres' }),
  email: z.string().email({ message: 'Por favor, insira um e-mail válido' }),
  phone: z.string().min(10, { message: 'Telefone deve ter pelo menos 10 dígitos' }),
  company: z.string().optional(),
  address: z.string().optional(),
});

const ProfilePage = () => {
  const { user, updateProfile, loading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAvatarLoading, setIsAvatarLoading] = useState(false);
  const { toast } = useToast();
  
  // Initialize form with react-hook-form and zod
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.user_metadata?.full_name || '',
      email: user?.email || '',
      phone: user?.user_metadata?.phone || '',
      company: user?.user_metadata?.company || '',
      address: user?.user_metadata?.address || '',
    },
  });

  // Update form when user data changes
  useEffect(() => {
    if (user) {
      reset({
        fullName: user.user_metadata?.full_name || '',
        email: user.email || '',
        phone: user.user_metadata?.phone || '',
        company: user.user_metadata?.company || '',
        address: user.user_metadata?.address || '',
      });
    }
  }, [user, reset]);

  // Handle form submission
  const onSubmit = async (data) => {
    if (!isDirty) {
      setIsEditing(false);
      return;
    }

    setIsLoading(true);
    
    try {
      await updateProfile({
        data: {
          full_name: data.fullName,
          phone: data.phone,
          company: data.company,
          address: data.address,
        },
      });
      
      toast({
        title: 'Perfil atualizado',
        description: 'Suas informações foram salvas com sucesso.',
      });
      
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Erro ao atualizar perfil',
        description: error.message || 'Ocorreu um erro ao tentar atualizar seu perfil. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle avatar upload
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsAvatarLoading(true);
    
    try {
      // In a real app, you would upload the file to a storage service
      // and then update the user's avatar URL in the database
      // This is a simplified example
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate upload
      
      toast({
        title: 'Foto atualizada',
        description: 'Sua foto de perfil foi atualizada com sucesso.',
      });
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast({
        title: 'Erro ao atualizar foto',
        description: 'Ocorreu um erro ao tentar atualizar sua foto de perfil.',
        variant: 'destructive',
      });
    } finally {
      setIsAvatarLoading(false);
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
        <title>Meu Perfil | Fontenele Log</title>
      </Helmet>
      
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Left column - Avatar */}
          <div className="md:w-1/3">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="text-center">Foto de Perfil</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center">
                <div className="relative group">
                  <Avatar className="h-32 w-32">
                    <AvatarImage 
                      src={user.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.user_metadata?.full_name || user.email)}&background=4f46e5&color=fff`} 
                      alt={user.user_metadata?.full_name || 'User'}
                    />
                    <AvatarFallback>
                      <User className="h-16 w-16" />
                    </AvatarFallback>
                  </Avatar>
                  
                  {isEditing && (
                    <label 
                      className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      htmlFor="avatar-upload"
                    >
                      <span className="text-white text-sm font-medium">Alterar</span>
                      <input
                        id="avatar-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                        disabled={isAvatarLoading}
                      />
                    </label>
                  )}
                </div>
                
                <div className="mt-4 text-center">
                  <h2 className="text-xl font-semibold">{user.user_metadata?.full_name || 'Usuário'}</h2>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  
                  {user.user_metadata?.role && (
                    <span className="inline-block mt-2 px-3 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full">
                      {user.user_metadata.role === 'admin' ? 'Administrador' : 'Usuário'}
                    </span>
                  )}
                </div>
                
                <div className="mt-6 w-full">
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Building className="h-4 w-4 mr-2" />
                      <span>{user.user_metadata?.company || 'Não informado'}</span>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Phone className="h-4 w-4 mr-2" />
                      <span>{user.user_metadata?.phone || 'Não informado'}</span>
                    </div>
                    <div className="flex items-start text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2">{user.user_metadata?.address || 'Endereço não informado'}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Right column - Profile form */}
          <div className="md:w-2/3">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Informações do Perfil</CardTitle>
                    <CardDescription>
                      Atualize suas informações de perfil e endereço de e-mail.
                    </CardDescription>
                  </div>
                  {!isEditing ? (
                    <Button 
                      variant="outline" 
                      onClick={() => setIsEditing(true)}
                    >
                      Editar Perfil
                    </Button>
                  ) : (
                    <div className="space-x-2">
                      <Button 
                        variant="outline" 
                        onClick={() => {
                          reset();
                          setIsEditing(false);
                        }}
                        disabled={isLoading}
                      >
                        Cancelar
                      </Button>
                      <Button 
                        onClick={handleSubmit(onSubmit)}
                        disabled={!isDirty || isLoading}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Salvando...
                          </>
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            Salvar Alterações
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Nome Completo</Label>
                      <Input 
                        id="fullName" 
                        placeholder="Seu nome completo" 
                        disabled={!isEditing}
                        {...register('fullName')}
                        className={errors.fullName ? 'border-red-500' : ''}
                      />
                      {errors.fullName && (
                        <p className="text-sm text-red-500 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.fullName.message}
                        </p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">E-mail</Label>
                      <Input 
                        id="email" 
                        type="email" 
                        placeholder="seu@email.com" 
                        disabled={!isEditing}
                        {...register('email')}
                        className={errors.email ? 'border-red-500' : ''}
                      />
                      {errors.email && (
                        <p className="text-sm text-red-500 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phone">Telefone</Label>
                      <Input 
                        id="phone" 
                        placeholder="(00) 00000-0000" 
                        disabled={!isEditing}
                        {...register('phone')}
                        className={errors.phone ? 'border-red-500' : ''}
                      />
                      {errors.phone && (
                        <p className="text-sm text-red-500 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.phone.message}
                        </p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="company">Empresa</Label>
                      <Input 
                        id="company" 
                        placeholder="Sua empresa" 
                        disabled={!isEditing}
                        {...register('company')}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="address">Endereço</Label>
                    <Input 
                      id="address" 
                      placeholder="Seu endereço completo" 
                      disabled={!isEditing}
                      {...register('address')}
                    />
                  </div>
                  
                  {isEditing && (
                    <div className="pt-4 border-t">
                      <h3 className="text-sm font-medium mb-3">Alterar Senha</h3>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="currentPassword">Senha Atual</Label>
                          <Input 
                            id="currentPassword" 
                            type="password" 
                            placeholder="Sua senha atual" 
                            disabled={isLoading}
                          />
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="newPassword">Nova Senha</Label>
                            <Input 
                              id="newPassword" 
                              type="password" 
                              placeholder="Nova senha" 
                              disabled={isLoading}
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                            <Input 
                              id="confirmPassword" 
                              type="password" 
                              placeholder="Confirme a nova senha" 
                              disabled={isLoading}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>
            
            {/* Danger Zone */}
            <Card className="mt-6 border-red-200 dark:border-red-900/50">
              <CardHeader>
                <CardTitle className="text-red-600 dark:text-red-400">Zona de Perigo</CardTitle>
                <CardDescription>
                  Ações irreversíveis que afetam sua conta.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <div>
                    <h4 className="font-medium text-red-800 dark:text-red-200">Excluir Conta</h4>
                    <p className="text-sm text-red-600 dark:text-red-400">
                      Uma vez excluída, sua conta não poderá ser recuperada.
                    </p>
                  </div>
                  <Button variant="destructive" disabled={isLoading}>
                    Excluir Minha Conta
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
