// apps/web/src/components/ui/slider.jsx
import * as React from 'react';
import { cn } from '@/lib/utils';

const Slider = React.forwardRef(({ 
  className, 
  min = 0, 
  max = 100, 
  step = 1, 
  value = [min], 
  onValueChange,
  ...props 
}, ref) => {
  const [internalValue, setInternalValue] = React.useState(value);

  React.useEffect(() => {
    setInternalValue(value);
  }, [value]);

  const handleChange = (index, newValue) => {
    const updated = [...internalValue];
    updated[index] = Number(newValue);
    setInternalValue(updated);
    onValueChange?.(updated);
  };

  const percentage = (internalValue[0] - min) / (max - min) * 100;

  return (
    <div
      ref={ref}
      className={cn(
        'relative flex w-full touch-none select-none items-center',
        className
      )}
      {...props}
    >
      <div className="relative h-2 w-full grow overflow-hidden rounded-full bg-secondary">
        <div 
          className="absolute h-full bg-primary"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={internalValue[0]}
        onChange={(e) => handleChange(0, e.target.value)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      <div 
        className="absolute block h-5 w-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
        style={{ left: `calc(${percentage}% - 10px)` }}
      />
    </div>
  );
});
Slider.displayName = 'Slider';

export { Slider };
