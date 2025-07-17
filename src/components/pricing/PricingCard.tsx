import * as React from 'react';
import { cn } from '@/lib/utils';
import { Check, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
type PricingTier = {
  name: string;
  description: string;
  price: string;
  period: string;
  features: string[];
  featured?: boolean;
  buttonText: string;
  buttonVariant?: 'default' | 'outline' | 'ghost' | 'gradient';
};

interface PricingCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tier: PricingTier;
}

export function PricingCard({ className, tier, ...props }: PricingCardProps) {
  return (
    <div
      className={cn(
        'relative flex flex-col p-6 bg-card rounded-2xl border border-border/30 overflow-hidden',
        tier.featured && 'border-primary/30 shadow-lg shadow-primary/10',
        className
      )}
      {...props}
    >
      {tier.featured && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="bg-gradient-to-r from-primary to-cyan-600 text-white text-xs font-medium px-4 py-1 rounded-full flex items-center">
            <Star className="h-3 w-3 mr-1" fill="currentColor" />
            Mais Popular
          </div>
        </div>
      )}
      
      <div className="mb-6">
        <h3 className="text-xl font-bold">{tier.name}</h3>
        <p className="text-muted-foreground text-sm">{tier.description}</p>
      </div>
      
      <div className="mb-6">
        <div className="flex items-baseline">
          <span className="text-4xl font-bold">{tier.price}</span>
          {tier.period && (
            <span className="text-muted-foreground ml-1">{tier.period}</span>
          )}
        </div>
        {tier.period && (
          <p className="text-sm text-muted-foreground mt-1">Cobrança mensal</p>
        )}
      </div>
      
      <div className="space-y-4 mb-8">
        {tier.features.map((feature, i) => (
          <div key={i} className="flex items-start">
            <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5 mr-2" />
            <span className="text-sm">{feature}</span>
          </div>
        ))}
      </div>
      
      <Button 
        className={cn(
          'w-full mt-auto',
          tier.buttonVariant || (tier.featured ? 'gradient' : 'outline')
        )}
        size="lg"
      >
        {tier.buttonText}
      </Button>
    </div>
  );
}

export function PricingCardSkeleton() {
  return (
    <div className="animate-pulse flex flex-col p-6 bg-card/50 rounded-2xl border border-border/30">
      <div className="h-6 bg-muted rounded w-3/4 mb-4"></div>
      <div className="h-4 bg-muted rounded w-1/2 mb-6"></div>
      
      <div className="h-10 bg-muted rounded w-1/2 mb-6"></div>
      
      <div className="space-y-3 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center">
            <div className="h-5 w-5 bg-muted rounded-full mr-2"></div>
            <div className="h-4 bg-muted rounded w-3/4"></div>
          </div>
        ))}
      </div>
      
      <div className="h-10 bg-muted rounded mt-auto"></div>
    </div>
  );
}
