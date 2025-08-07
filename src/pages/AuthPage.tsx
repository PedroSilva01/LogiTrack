import { useState, useEffect } from 'react';
;
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Bot } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

interface FormValues {
  email: string;
  password: string;
}

interface FormErrors {
  email?: string;
  password?: string;
  [key: string]: string | undefined;
}

const AuthPage = () => {
  const [formData, setFormData] = useState<FormValues>({
    email: '',
    password: ''
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const maxAttempts = 5;

  const { signIn, isAuthenticated, loading: authLoading, error: authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // Handle form input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error for this field when user types
    if (formErrors[name as keyof FormErrors]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Handle form submission
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    // Check login attempts
    if (loginAttempts >= maxAttempts) {
      const timeLeft = Math.ceil((5 - (Date.now() - loginAttempts) / 60000));
      toast({
        variant: "destructive",
        title: "Muitas tentativas",
        description: `Por segurança, tente novamente em ${timeLeft} minutos.`,
      });
      return;
    }

    setIsSubmitting(true);
    setLoginAttempts(prev => prev + 1);

    try {
      const { error: signInError } = await signIn(formData.email, formData.password);

      if (signInError) {
        throw signInError;
      }

      // Se chegou aqui, o login foi bem-sucedido
      // O redirecionamento será tratado pelo useEffect abaixo

    } catch (error) {
      console.error('Login error:', error);
      // Error is already handled by the auth context
      if (error) {
        toast({
          variant: "destructive",
          title: "Erro de Login",
          description: error.message || "Erro ao tentar fazer login. Por favor, tente novamente."
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Form validation
  const validateForm = (values: FormValues): FormErrors => {
    const errors: FormErrors = {};

    if (!values.email) {
      errors.email = 'E-mail é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      errors.email = 'E-mail inválido';
    }

    if (!values.password) {
      errors.password = 'Senha é obrigatória';
    } else if (values.password.length < 6) {
      errors.password = 'A senha deve ter pelo menos 6 caracteres';
    }

    return errors;
  };

  // Efeito para redirecionar se já estiver autenticado
  useEffect(() => {
    if (isAuthenticated) {
      // Tenta obter o redirecionamento do estado da rota ou do parâmetro da URL
      const from = location.state?.from?.pathname ||
        new URLSearchParams(window.location.search).get('redirectTo') ||
        '/';

      console.log('Redirecionando após autenticação para:', from);
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location.state]);

  // Show error toast when auth error changes
  useEffect(() => {
    if (authError) {
      toast({
        variant: "destructive",
        title: "Falha no login",
        description: authError.message,
      });
    }
  }, [authError, toast]);

  return (
    <>
      <Helmet>
        <title>Login - LogiTrack</title>
      </Helmet>
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background to-muted/50 p-4">
        <div className="w-full max-w-md bg-card rounded-lg shadow-lg p-6 border border-border/50">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 font-bold text-2xl text-foreground hover:text-primary transition-colors">
              <Bot className="h-8 w-8 text-primary" />
              <span>LogiTrack</span>
            </Link>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-foreground">Acesse sua conta</CardTitle>
              <CardDescription className="text-muted-foreground">
                Insira suas credenciais para acessar a plataforma.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleLogin}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-foreground font-medium">
                    Email
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className={`border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors ${formErrors.email ? 'border-red-500' : ''}`}
                    placeholder="seu@email.com"
                  />
                </div>
                {formErrors.email && (
                  <p className="mt-1 text-sm text-red-500">{formErrors.email}</p>
                )}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-foreground font-medium">
                      Senha
                    </Label>
                    <Link
                      to="/forgot-password"
                      className="text-sm text-primary hover:underline font-medium"
                    >
                      Esqueceu a senha?
                    </Link>
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className={`border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors ${formErrors.password ? 'border-red-500' : ''}`}
                    placeholder="••••••••"
                  />
                </div>
                {formErrors.password && (
                  <p className="mt-1 text-sm text-red-500">{formErrors.password}</p>
                )}
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  type="submit"
                  disabled={isSubmitting || authLoading}
                >
                  {isSubmitting || authLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Entrando...
                    </>
                  ) : 'Entrar'}
                </Button>
                <p className="text-sm text-center text-foreground/80">
                  Não tem uma conta?{' '}
                  <Link
                    to="/signup"
                    className="font-semibold text-primary hover:text-primary/90 hover:underline transition-colors"
                  >
                    Cadastre-se
                  </Link>
                </p>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
};

export default AuthPage;