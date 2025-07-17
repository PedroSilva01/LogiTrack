import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
interface FeatureCardProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: React.ReactNode;
  title: string;
  description: string;
  delay?: number;
}

export function FeatureCard({
  className,
  icon,
  title,
  description,
  delay = 0,
  ...props
}: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: delay * 0.1 }}
      className={cn(
        'group relative p-6 bg-card border border-border/30 rounded-xl hover:shadow-lg transition-shadow duration-300',
        className
      )}
      {...props}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl -z-10" />
      
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:bg-primary/20 transition-colors duration-300">
        {icon}
      </div>
      
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </motion.div>
  );
}

export function FeatureCardSkeleton() {
  return (
    <div className="animate-pulse p-6 bg-card/50 border border-border/30 rounded-xl">
      <div className="w-12 h-12 rounded-lg bg-muted mb-4"></div>
      <div className="h-5 bg-muted rounded w-3/4 mb-3"></div>
      <div className="h-3 bg-muted rounded w-full mb-2"></div>
      <div className="h-3 bg-muted rounded w-5/6"></div>
    </div>
  );
}
