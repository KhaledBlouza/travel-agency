// apps/web/src/components/ui/popover.jsx
import * as React from 'react';
import { cn } from '@/lib/utils';

const Popover = ({ children }) => {
  return <div className="relative">{children}</div>;
};

const PopoverTrigger = React.forwardRef(({ className, children, ...props }, ref) => (
  <div ref={ref} className={className} {...props}>
    {children}
  </div>
));
PopoverTrigger.displayName = 'PopoverTrigger';

const PopoverContent = React.forwardRef(({ className, align = 'center', children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'absolute z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none',
      align === 'start' && 'left-0',
      align === 'end' && 'right-0',
      align === 'center' && 'left-1/2 transform -translate-x-1/2',
      className
    )}
    {...props}
  >
    {children}
  </div>
));
PopoverContent.displayName = 'PopoverContent';

export { Popover, PopoverTrigger, PopoverContent };