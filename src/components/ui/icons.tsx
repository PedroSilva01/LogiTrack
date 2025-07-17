import type { ComponentProps } from 'react';
import { Loader2, Mail, AlertCircle, CheckCircle2, XCircle, Info, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
type IconProps = ComponentProps<'svg'> & {
  className?: string;
};

export const Icons = {
  spinner: (props: IconProps) => (
    <Loader2 className="animate-spin" {...props} />
  ),
  mail: (props: IconProps) => (
    <Mail {...props} />
  ),
  alertCircle: (props: IconProps) => (
    <AlertCircle {...props} />
  ),
  checkCircle: (props: IconProps) => (
    <CheckCircle2 {...props} />
  ),
  xCircle: (props: IconProps) => (
    <XCircle {...props} />
  ),
  info: (props: IconProps) => (
    <Info {...props} />
  ),
  chevronDown: (props: IconProps) => (
    <ChevronDown {...props} />
  ),
  chevronLeft: (props: IconProps) => (
    <ChevronLeft {...props} />
  ),
  chevronRight: (props: IconProps) => (
    <ChevronRight {...props} />
  )
};

export type IconName = keyof typeof Icons;
