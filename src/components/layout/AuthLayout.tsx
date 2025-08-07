import * as React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Icons } from '../ui/icons';
interface AuthLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  title: string;
  description?: string;
  showLogo?: boolean;
  showFooterLinks?: boolean;
}

export function AuthLayout({
  children,
  title,
  description,
  className,
  showLogo = true,
  showFooterLinks = true,
  ...props
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="container relative min-h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
        <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-primary/70" />
          <div className="relative z-20 flex items-center text-lg font-medium">
            <Icons.checkCircle className="mr-2 h-8 w-8 text-white" />
            <span className="font-semibold text-white">Gestão OS</span>
          </div>
          <div className="relative z-20 mt-auto">
            <blockquote className="space-y-2">
              <p className="text-lg text-white/90">
                "O sistema de gestão mais completo para sua assistência técnica."
              </p>
              <footer className="text-sm text-white/80">
                Equipe Gestão OS
              </footer>
            </blockquote>
          </div>
        </div>
        
        <div className="lg:p-8">
          <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[400px]">
            <div className="flex flex-col space-y-2 text-center">
              {showLogo && (
                <div className="mx-auto flex items-center justify-center space-x-2">
                  <Icons.checkCircle className="h-8 w-8 text-primary" />
                  <span className="text-2xl font-bold">Gestão OS</span>
                </div>
              )}
              <h1 className="text-2xl font-semibold tracking-tight">
                {title}
              </h1>
              {description && (
                <p className="text-sm text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            
            <div className={cn('grid gap-6', className)} {...props}>
              {children}
            </div>
            
            {showFooterLinks && (
              <div className="px-8 text-center text-sm text-muted-foreground">
                <Link
                  to="/terms"
                  className="hover:text-primary underline underline-offset-4"
                >
                  Termos de Serviço
                </Link>{' '}
                e{' '}
                <Link
                  to="/privacy"
                  className="hover:text-primary underline underline-offset-4"
                >
                  Política de Privacidade
                </Link>
                .
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
