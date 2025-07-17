import * as React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Icons } from '../ui/icons';
import { useNavigate } from 'react-router-dom';
type PageHeaderProps = {
  title: string;
  description?: string | React.ReactNode;
  backButton?: boolean;
  backButtonHref?: string;
  actions?: React.ReactNode;
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
};

export function PageHeader({
  title,
  description,
  backButton = false,
  backButtonHref,
  actions,
  className,
  titleClassName,
  descriptionClassName,
}: PageHeaderProps) {
  const navigate = useNavigate();
  
  const handleBack = () => {
    if (backButtonHref) {
      navigate(backButtonHref);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className={cn('flex flex-col space-y-2', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {backButton && (
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              onClick={handleBack}
              aria-label="Voltar"
            >
              <Icons.chevronLeft className="h-4 w-4" />
              <span className="sr-only">Voltar</span>
            </Button>
          )}
          <div>
            <h1 className={cn('text-2xl font-bold tracking-tight', titleClassName)}>
              {title}
            </h1>
            {description && (
              <p className={cn('text-sm text-muted-foreground', descriptionClassName)}>
                {description}
              </p>
            )}
          </div>
        </div>
        {actions && <div className="flex items-center space-x-2">{actions}</div>}
      </div>
    </div>
  );
}
