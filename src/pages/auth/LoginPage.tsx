import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import Card from '@/components/ui/card';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Form from '@/components/ui/Form';

// Importar subcomponentes necessários
const { CardContent, CardHeader, CardTitle, CardDescription, CardFooter } = Card;

// Definir tipo para os dados do formulário
type LoginFormData = z.infer<typeof loginSchema>;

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
  const form = useForm<LoginFormData>({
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
  const onSubmit = async (data: LoginFormData) => {
    if (loginAttempts >= maxAttempts) {
      toast({
        title: 'Acesso bloqueado',
        description: 'Você excedeu o número máximo de tentativas. Tente novamente mais tarde.',
        variant: 'destructive'
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await signIn(data.email, data.password);

      // Resetar tentativas em caso de sucesso
      setLoginAttempts(0);

      // O redirecionamento será tratado pelo useEffect quando isAuthenticated mudar
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Credenciais inválidas';
      const newAttempts = loginAttempts + 1;
      setLoginAttempts(newAttempts);

      const remainingAttempts = maxAttempts - newAttempts;

      toast({
        title: 'Erro ao fazer login',
        description: `${errorMessage} ${remainingAttempts > 0
          ? `(${remainingAttempts} tentativa${remainingAttempts > 1 ? 's' : ''} restante${remainingAttempts > 1 ? 's' : ''})`
          : ''
          }`,
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <>
      <Helmet>
        <title>Login | Sistema de Gestão de Frotas</title>
        <meta name="description" content="Faça login para acessar o sistema de gestão de frotas" />
      </Helmet>

      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">
              Acesso ao Sistema
            </CardTitle>
            <CardDescription className="text-center">
              Insira suas credenciais para acessar sua conta
            </CardDescription>
          </CardHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium">
                        E-mail
                      </label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="seu@email.com"
                        disabled={isSubmitting}
                        {...field}
                      />
                      {form.formState.errors.email && (
                        <p className="text-sm text-red-500">
                          {form.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label htmlFor="password" className="text-sm font-medium">
                          Senha
                        </label>
                        <button
                          type="button"
                          onClick={togglePasswordVisibility}
                          className="text-sm text-blue-600 hover:underline"
                        >
                          {showPassword ? 'Ocultar' : 'Mostrar'}
                        </button>
                      </div>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••"
                          disabled={isSubmitting}
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={togglePasswordVisibility}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {form.formState.errors.password && (
                        <p className="text-sm text-red-500">
                          {form.formState.errors.password.message}
                        </p>
                      )}
                    </div>
                  )}
                />

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => navigate('/forgot-password')}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Esqueceu sua senha?
                  </button>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col space-y-4">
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
                  ) : (
                    'Entrar'
                  )}
                </Button>

                <div className="text-center text-sm">
                  Não tem uma conta?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/register')}
                    className="text-blue-600 hover:underline"
                  >
                    Cadastre-se
                  </button>
                </div>
              </CardFooter>
            </form>
          </Form>
        </Card>
      </div>
    </>
  );
};

export default LoginPage;
