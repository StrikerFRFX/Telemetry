import * as React from 'react';
import { cn } from '@/lib/utils';

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-xl border border-zinc-800 bg-telemetry-panel/90 text-zinc-100 shadow-lg shadow-black/20',
        className
      )}
      {...props}
    />
  )
);

Card.displayName = 'Card';
