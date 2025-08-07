import { type ReactElement, ComponentType } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
interface StatsCardProps {
  title: string;
  value: string | number;
  icon: ComponentType;
  variant?: 'default' | 'success' | 'warning' | 'destructive';
}

const StatsCard = ({ title, value, icon: Icon, variant = 'default' }: StatsCardProps) => {
  // Ensure variant is always valid
  const safeVariant = ['default', 'success', 'warning', 'destructive'].includes(variant) 
    ? variant 
    : 'default';
    
  const variantClasses = {
    default: {
      bg: 'bg-primary/10',
      text: 'text-primary',
      border: 'border-primary',
    },
    success: {
      bg: 'bg-green-50',
      text: 'text-green-700',
      border: 'border-green-500',
    },
    warning: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-400',
    },
    destructive: {
      bg: 'bg-red-50',
      text: 'text-red-700',
      border: 'border-red-500',
    },
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">
      <div className={cn("absolute top-0 left-0 h-full w-1", variantClasses[variant as keyof typeof variantClasses].border)} />
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-4">
        <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide">{title}</CardTitle>
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-110", variantClasses[variant as keyof typeof variantClasses].bg, variantClasses[variant as keyof typeof variantClasses].text)}>
          {React.createElement(Icon, { className: "h-5 w-5" })}
        </div>
      </CardHeader>
      <CardContent className="pb-4">
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        <div className="mt-1 text-xs text-muted-foreground">
          {safeVariant === 'default' && 'Total registrado'}
          {safeVariant === 'success' && 'Em dia'}
          {safeVariant === 'warning' && 'Atenção'}
          {safeVariant === 'destructive' && 'Necessita atenção'}
        </div>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
