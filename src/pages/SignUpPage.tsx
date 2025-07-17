import React, { React, { useState } } from 'react';
;
import { Link } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Bot, CheckCircle } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/lib/customSupabaseClient';

const SignUpPage = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignedUp, setIsSignedUp] = useState(false);
  const { toast } = useToast();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Falha no cadastro',
        description: error.message,
      });
    } else {
      setIsSignedUp(true);
    }
    setLoading(false);
  };

  if (isSignedUp) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background to-secondary p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto bg-green-100 rounded-full p-3 w-fit mb-4">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <CardTitle>Verifique seu email!</CardTitle>
            <CardDescription>
              Enviamos um link de confirmação para <span className="font-bold text-primary">{email}</span>. Por favor, clique no link para ativar sua conta.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button className="w-full" asChild>
              <Link to="/login">Voltar para o Login</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Cadastro - LogiTrack</title>
      </Helmet>
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background to-secondary p-4">
        <div className="w-full max-w-md">
           <div className="text-center mb-6">
            <Link to="/" className="inline-flex items-center gap-2 font-bold text-2xl">
              <Bot className="h-8 w-8 text-primary" />
              LogiTrack
            </Link>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Crie sua conta</CardTitle>
              <CardDescription>Comece a otimizar sua frota hoje mesmo.</CardDescription>
            </CardHeader>
            <form onSubmit={handleSignUp}>
              <CardContent className="space-y-4">
                 <div className="space-y-2">
                  <Label htmlFor="fullName">Nome Completo</Label>
                  <Input 
                    id="fullName" 
                    type="text" 
                    autoComplete="name"
                    placeholder="Seu nome" 
                    required 
                    value={fullName} 
                    onChange={(e) => setFullName(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    autoComplete="email"
                    placeholder="seu@email.com" 
                    required 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    autoComplete="new-password"
                    placeholder="Mínimo de 6 caracteres" 
                    required 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button className="w-full" type="submit" disabled={loading}>
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Criar conta'}
                </Button>
                 <p className="text-sm text-center text-muted-foreground">
                  Já tem uma conta?{' '}
                  <Link to="/login" className="font-semibold text-primary hover:underline">
                    Entrar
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

export default SignUpPage;
