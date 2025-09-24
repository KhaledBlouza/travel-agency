// src/components/ui/dropdown-menu.jsx
import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

const DropdownMenuContext = createContext();

export const DropdownMenu = ({ children, open, onOpenChange }) => {
  const [isOpen, setIsOpen] = useState(open || false);
  const triggerRef = useRef(null);
  const contentRef = useRef(null);

  const handleOpenChange = (newOpen) => {
    setIsOpen(newOpen);
    if (onOpenChange) onOpenChange(newOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        contentRef.current &&
        !contentRef.current.contains(event.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target)
      ) {
        handleOpenChange(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        handleOpenChange(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('keydown', handleEscape);
      };
    }
  }, [isOpen]);

  return (
    <DropdownMenuContext.Provider value={{ 
      isOpen, 
      setIsOpen: handleOpenChange,
      triggerRef,
      contentRef
    }}>
      <div className="relative">
        {children}
      </div>
    </DropdownMenuContext.Provider>
  );
};

export const DropdownMenuTrigger = ({ children, asChild = false, className = '', ...props }) => {
  const { setIsOpen, isOpen, triggerRef } = useContext(DropdownMenuContext);
  
  const handleClick = () => {
    setIsOpen(!isOpen);
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      ref: triggerRef,
      onClick: handleClick,
      className: `${children.props.className || ''} ${className}`,
      ...props
    });
  }

  return (
    <button
      ref={triggerRef}
      onClick={handleClick}
      className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const DropdownMenuContent = ({ 
  children, 
  className = '',
  align = 'center',
  side = 'bottom',
  sideOffset = 4,
  ...props 
}) => {
  const { isOpen, contentRef } = useContext(DropdownMenuContext);
  
  if (!isOpen) return null;

  const alignmentClasses = {
    start: 'left-0',
    center: 'left-1/2 transform -translate-x-1/2',
    end: 'right-0'
  };

  const sideClasses = {
    top: `bottom-full mb-2`,
    bottom: `top-full mt-2`,
    left: `right-full mr-2`,
    right: `left-full ml-2`
  };

  return (
    <div
      ref={contentRef}
      className={`
        absolute z-50 min-w-[8rem] overflow-hidden rounded-md border bg-white p-1 text-gray-950 shadow-md
        ${alignmentClasses[align]}
        ${sideClasses[side]}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

export const DropdownMenuItem = ({ 
  children, 
  className = '',
  inset = false,
  onClick,
  disabled = false,
  asChild = false,
  ...props 
}) => {
  const { setIsOpen } = useContext(DropdownMenuContext);

  const handleClick = (event) => {
    if (!disabled) {
      if (onClick) onClick(event);
      setIsOpen(false);
    }
  };

  // Handle asChild prop properly
  if (asChild && React.isValidElement(children)) {
    // Extract asChild from props to avoid passing it to DOM
    const { asChild: _, ...restProps } = props;
    return React.cloneElement(children, {
      onClick: handleClick,
      className: `
        relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors
        ${disabled 
          ? 'pointer-events-none opacity-50' 
          : 'hover:bg-gray-100 focus:bg-gray-100'
        }
        ${inset ? 'pl-8' : ''}
        ${className}
        ${children.props.className || ''}
      `,
      ...restProps
    });
  }

  // Remove asChild from props before spreading to DOM element
  const { asChild: _, ...restProps } = props;

  return (
    <div
      onClick={handleClick}
      className={`
        relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors
        ${disabled 
          ? 'pointer-events-none opacity-50' 
          : 'hover:bg-gray-100 focus:bg-gray-100'
        }
        ${inset ? 'pl-8' : ''}
        ${className}
      `}
      {...restProps}
    >
      {children}
    </div>
  );
};

export const DropdownMenuCheckboxItem = ({ 
  children, 
  checked, 
  onCheckedChange,
  className = '',
  ...props 
}) => {
  const { setIsOpen } = useContext(DropdownMenuContext);

  const handleClick = () => {
    if (onCheckedChange) onCheckedChange(!checked);
  };

  return (
    <div
      onClick={handleClick}
      className={`
        relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors
        hover:bg-gray-100 focus:bg-gray-100
        ${className}
      `}
      {...props}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        {checked && (
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <polyline points="20,6 9,17 4,12"></polyline>
          </svg>
        )}
      </span>
      {children}
    </div>
  );
};

export const DropdownMenuRadioItem = ({ 
  children, 
  value,
  checked,
  className = '',
  ...props 
}) => {
  return (
    <div
      className={`
        relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors
        hover:bg-gray-100 focus:bg-gray-100
        ${className}
      `}
      {...props}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        {checked && (
          <div className="h-2 w-2 rounded-full bg-current" />
        )}
      </span>
      {children}
    </div>
  );
};

export const DropdownMenuLabel = ({ 
  children, 
  className = '',
  inset = false,
  ...props 
}) => {
  return (
    <div
      className={`
        px-2 py-1.5 text-sm font-semibold text-gray-900
        ${inset ? 'pl-8' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

export const DropdownMenuSeparator = ({ className = '', ...props }) => {
  return (
    <div
      className={`-mx-1 my-1 h-px bg-gray-200 ${className}`}
      {...props}
    />
  );
};

export const DropdownMenuShortcut = ({ children, className = '' }) => {
  return (
    <span className={`ml-auto text-xs tracking-widest text-gray-500 ${className}`}>
      {children}
    </span>
  );
};

export const DropdownMenuGroup = ({ children, ...props }) => {
  return <div {...props}>{children}</div>;
};

export const DropdownMenuPortal = ({ children, ...props }) => {
  return <div {...props}>{children}</div>;
};

export const DropdownMenuSub = ({ children, ...props }) => {
  return <div {...props}>{children}</div>;
};

export const DropdownMenuSubContent = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`z-50 min-w-[8rem] overflow-hidden rounded-md border bg-white p-1 text-gray-950 shadow-lg ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const DropdownMenuSubTrigger = ({ children, className = '', inset = false, ...props }) => {
  return (
    <div
      className={`
        flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors
        hover:bg-gray-100 focus:bg-gray-100
        ${inset ? 'pl-8' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
      <svg className="ml-auto h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <polyline points="9,18 15,12 9,6"></polyline>
      </svg>
    </div>
  );
};

export const DropdownMenuRadioGroup = ({ children, ...props }) => {
  return <div {...props}>{children}</div>;
};