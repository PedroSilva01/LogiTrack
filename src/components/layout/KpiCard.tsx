import { type ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ArrowUp, ArrowDown, type LucideIcon } from 'lucide-react';

type Variant = 'default' | 'positive' | 'negative' | 'warning';

interface KpiCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  variant?: Variant;
  trend?: 'up' | 'down' | 'neutral';
  change?: string;
}

const variantClasses: Record<Variant, string> = {
  default: 'text-primary',
  positive: 'text-green-600',
  negative: 'text-red-600',
  warning: 'text-yellow-500',
};

const trendIcons = {
  up: ArrowUp,
  down: ArrowDown,
  neutral: null,
};

const trendColors = {
  up: 'text-green-600',
  down: 'text-red-600',
  neutral: 'text-muted-foreground',
};

const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  icon: Icon,
  variant = 'default',
  trend,
  change,
}) => {
  const TrendIcon = trend ? trendIcons[trend] : null;
  const trendColor = trend ? trendColors[trend] : '';

  return (
    <Card className="hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {Icon && <Icon className={cn('h-5 w-5', variantClasses[variant])} />}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend && change && (
          <div className={cn('flex items-center text-xs mt-1', trendColor)}>
            {TrendIcon && <TrendIcon className="h-3 w-3 mr-1" />}
            <span>{change}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default KpiCard;