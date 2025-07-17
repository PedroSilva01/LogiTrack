import type { Variants } from 'framer-motion';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
interface AnimationWrapperProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  yOffset?: number;
  xOffset?: number;
  scale?: number;
  opacity?: number;
  once?: boolean;
  as?: keyof JSX.IntrinsicElements;
  viewport?: {
    once?: boolean;
    amount?: number | 'some' | 'all';
    margin?: string;
  };
  variants?: Variants;
  initial?: string | boolean;
  animate?: string | boolean;
  whileInView?: string | boolean;
  whileHover?: string | object;
  whileTap?: string | object;
  exit?: string | object;
  custom?: any;
  transition?: object;
  [key: string]: any;
}

export function AnimationWrapper({
  children,
  className,
  delay = 0,
  duration = 0.5,
  yOffset = 20,
  xOffset = 0,
  scale = 1,
  opacity = 1,
  once = true,
  as = 'div',
  viewport = { once: true },
  variants,
  initial = 'hidden',
  animate = 'visible',
  whileInView = 'visible',
  whileHover,
  whileTap,
  exit,
  custom,
  transition = {},
  ...props
}: AnimationWrapperProps) {
  const MotionComponent = motion[as as keyof typeof motion] as any;
  
  const defaultVariants: Variants = variants || {
    hidden: { 
      opacity: 0, 
      y: yOffset,
      x: xOffset,
      scale: scale * 0.95 
    },
    visible: {
      opacity: opacity,
      y: 0,
      x: 0,
      scale: 1,
      transition: {
        duration: duration,
        delay: delay,
        ease: [0.16, 1, 0.3, 1],
        ...transition,
      },
    },
  };

  return (
    <MotionComponent
      className={cn('w-full', className)}
      initial={initial}
      animate={animate}
      whileInView={whileInView}
      viewport={viewport}
      variants={defaultVariants}
      whileHover={whileHover}
      whileTap={whileTap}
      exit={exit}
      custom={custom}
      {...props}
    >
      {children}
    </MotionComponent>
  );
}

interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  staggerChildren?: number;
  delayChildren?: number;
  as?: keyof JSX.IntrinsicElements;
  viewport?: {
    once?: boolean;
    amount?: number | 'some' | 'all';
  };
}

export function StaggerContainer({
  children,
  className,
  staggerChildren = 0.1,
  delayChildren = 0.1,
  as = 'div',
  viewport = { once: true },
  ...props
}: StaggerContainerProps) {
  const MotionComponent = motion[as as keyof typeof motion] as any;
  
  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerChildren,
        delayChildren: delayChildren,
      },
    },
  };

  return (
    <MotionComponent
      className={cn('w-full', className)}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={viewport}
      {...props}
    >
      {children}
    </MotionComponent>
  );
}

interface FadeInProps extends Omit<AnimationWrapperProps, 'yOffset' | 'xOffset' | 'scale'> {
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
}

export function FadeIn({
  direction = 'up',
  distance = 20,
  ...props
}: FadeInProps) {
  const directionMap = {
    up: { y: distance },
    down: { y: -distance },
    left: { x: distance },
    right: { x: -distance },
  };

  return (
    <AnimationWrapper
      variants={{
        hidden: { opacity: 0, ...directionMap[direction] },
        visible: { opacity: 1, x: 0, y: 0 },
      }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      {...props}
    >
      {props.children}
    </AnimationWrapper>
  );
}

interface ScaleInProps extends Omit<AnimationWrapperProps, 'scale' | 'opacity'> {
  from?: number;
  to?: number;
}

export function ScaleIn({
  from = 0.9,
  to = 1,
  ...props
}: ScaleInProps) {
  return (
    <AnimationWrapper
      variants={{
        hidden: { opacity: 0, scale: from },
        visible: { opacity: 1, scale: to },
      }}
      transition={{ type: 'spring', stiffness: 100, damping: 15 }}
      {...props}
    >
      {props.children}
    </AnimationWrapper>
  );
}

interface FadeInStaggerProps extends Omit<StaggerContainerProps, 'children'> {
  children: ReactNode | ReactNode[];
  delay?: number;
  duration?: number;
  yOffset?: number;
}

export function FadeInStagger({
  children,
  className,
  delay = 0.1,
  duration = 0.5,
  yOffset = 20,
  ...props
}: FadeInStaggerProps) {
  return (
    <StaggerContainer
      className={className}
      staggerChildren={delay}
      {...props}
    >
      {Array.isArray(children) ? (
        children.map((child, index) => (
          <FadeIn
            key={index}
            delay={index * delay}
            duration={duration}
            yOffset={yOffset}
          >
            {child}
          </FadeIn>
        ))
      ) : (
        <FadeIn duration={duration} yOffset={yOffset}>
          {children}
        </FadeIn>
      )}
    </StaggerContainer>
  );
}
