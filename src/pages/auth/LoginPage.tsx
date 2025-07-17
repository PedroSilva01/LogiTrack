import React, { React, { useState, useEffect } } from 'react';
;
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
// Schema de validação com Zod
const loginSchema = z.object({
  email: z.string().email('E-mail inválido').min(1, 'E-mail é obrigatório'),
  password: z.string().min(6, 'A senha deve ter no mínimo 6 caracteres')
});

const LoginPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const maxAttempts = 5;
  
  const { signIn, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  
  // Configuração do formulário com react-hook-form e zod
  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });
  
  // Redireciona se já estiver autenticado
  useEffect(() => {
    if (isAuthenticated) {
      const redirectTo = searchParams.get('redirectTo') || '/app/dashboard';
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, searchParams]);
  
  // Manipulador de login
  const onSubmit = async (data) => {
    if (loginAttempts >= maxAttempts) {
      toast({
        title: 'Muitas tentativas',
        description: 'Você excedeu o número máximo de tentativas. Tente novamente mais tarde.',
        variant: 'destructive'
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      await signIn(data.email, data.password);
      
      toast({
        title: 'Login realizado com sucesso!',
        description: 'Redirecionando para o painel...',
      });
      
    } catch (error) {
      console.error('Login error:', error);
      const attemptsLeft = maxAttempts - loginAttempts - 1;
      setLoginAttempts(prev => prev + 1);
      
      toast({
        title: 'Erro no login',
        description: error.message || 'Credenciais inválidas. Tente novamente.' + 
          (attemptsLeft > 0 ? ` Tentativas restantes: ${attemptsLeft}` : ''),
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <>
      <Helmet>
        <title>Login | Sistema de Gestão</title>
        <meta name="description" content="Faça login para acessar o sistema de gestão" />
      </Helmet>
      
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">
              Acesso ao Sistema
            </CardTitle>
            <CardDescription className="text-center">
              Entre com suas credenciais para acessar o painel
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-mail</FormLabel>
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="seu@email.com" 
                          autoComplete="username"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel>Senha</FormLabel>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          className="h-auto p-0 text-xs"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? 'Ocultar' : 'Mostrar'}
                        </Button>
                      </div>
                      <FormControl>
                        <Input 
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••"
                          autoComplete="current-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="pt-2">
                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Entrando...
                      </>
                    ) : 'Entrar'}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
          
          <CardFooter className="flex flex-col space-y-4">
            <div className="text-center text-sm text-muted-foreground">
              <Button variant="link" className="p-0 h-auto" asChild>
                <Link to="/esqueci-minha-senha">
                  Esqueceu sua senha?
                </Link>
              </Button>
            </div>
            
            <div className="text-center text-sm">
              <span className="text-muted-foreground">Não tem uma conta? </span>
              <Button variant="link" className="p-0 h-auto" asChild>
                <Link to="/cadastro" className="font-medium">
                  Cadastre-se
                </Link>
              </Button>
            </div>
          </CardFooter>
        </Card>
      </div>
    </>
  );
};

export default LoginPage;
