import * as React from 'react';
import { cn } from '@/lib/utils';
import { Badge, type BadgeProps } from './badge';
import { Icons } from './icons';
type StatusVariant =
  | 'active'
  | 'inactive'
  | 'pending'
  | 'completed'
  | 'failed'
  | 'processing'
  | 'on-hold'
  | 'cancelled'
  | 'delivered'
  | 'shipped'
  | 'returned';

interface StatusBadgeProps extends Omit<BadgeProps, 'variant'> {
  variant: StatusVariant;
  showIcon?: boolean;
  showText?: boolean;
  className?: string;
}

const statusConfig: Record<
  StatusVariant,
  {
    label: string;
    variant: BadgeProps['variant'];
    icon: React.ReactNode;
  }
> = {
  active: {
    label: 'Ativo',
    variant: 'success',
    icon: <Icons.checkCircle className="h-3 w-3" />,
  },
  inactive: {
    label: 'Inativo',
    variant: 'outline',
    icon: <Icons.xCircle className="h-3 w-3" />,
  },
  pending: {
    label: 'Pendente',
    variant: 'warning',
    icon: <Icons.clock className="h-3 w-3" />,
  },
  completed: {
    label: 'Concluído',
    variant: 'success',
    icon: <Icons.checkCircle className="h-3 w-3" />,
  },
  failed: {
    label: 'Falhou',
    variant: 'destructive',
    icon: <Icons.xCircle className="h-3 w-3" />,
  },
  processing: {
    label: 'Processando',
    variant: 'info',
    icon: <Icons.loader2 className="h-3 w-3 animate-spin" />,
  },
  'on-hold': {
    label: 'Em espera',
    variant: 'warning',
    icon: <Icons.pauseCircle className="h-3 w-3" />,
  },
  cancelled: {
    label: 'Cancelado',
    variant: 'destructive',
    icon: <Icons.xCircle className="h-3 w-3" />,
  },
  delivered: {
    label: 'Entregue',
    variant: 'success',
    icon: <Icons.packageCheck className="h-3 w-3" />,
  },
  shipped: {
    label: 'Enviado',
    variant: 'info',
    icon: <Icons.truck className="h-3 w-3" />,
  },
  returned: {
    label: 'Devolvido',
    variant: 'warning',
    icon: <Icons.rotateCcw className="h-3 w-3" />,
  },
};

export function StatusBadge({
  variant,
  showIcon = true,
  showText = true,
  className,
  ...props
}: StatusBadgeProps) {
  const config = statusConfig[variant] || statusConfig.inactive;
  
  return (
    <Badge
      variant={config.variant}
      className={cn('whitespace-nowrap', className)}
      icon={showIcon ? config.icon : undefined}
      {...props}
    >
      {showText ? config.label : null}
    </Badge>
  );
}

// Export a type-safe helper function to get status label
export function getStatusLabel(status: StatusVariant): string {
  return statusConfig[status]?.label || status;
}

// Export a type-safe helper function to get status variant
export function getStatusVariant(status: StatusVariant): BadgeProps['variant'] {
  return statusConfig[status]?.variant || 'outline';
}
