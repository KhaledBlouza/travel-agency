import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

const PopoverContext = createContext();

export const Popover = ({ children, open, onOpenChange }) => {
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

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  return (
    <PopoverContext.Provider value={{ 
      isOpen, 
      setIsOpen: handleOpenChange,
      triggerRef,
      contentRef
    }}>
      <div className="relative">
        {children}
      </div>
    </PopoverContext.Provider>
  );
};

export const PopoverTrigger = ({ children, asChild = false, ...props }) => {
  const { setIsOpen, isOpen, triggerRef } = useContext(PopoverContext);
  
  const handleClick = () => {
    setIsOpen(!isOpen);
  };

  if (asChild) {
    return React.cloneElement(children, {
      ref: triggerRef,
      onClick: handleClick,
      ...props
    });
  }

  return (
    <button ref={triggerRef} onClick={handleClick} {...props}>
      {children}
    </button>
  );
};

export const PopoverContent = ({ 
  children, 
  className = '',
  align = 'center',
  side = 'bottom',
  ...props 
}) => {
  const { isOpen, contentRef } = useContext(PopoverContext);
  
  if (!isOpen) return null;

  return (
    <div
      ref={contentRef}
      className={`absolute z-50 min-w-[8rem] overflow-hidden rounded-md border bg-white p-1 shadow-md top-full mt-1 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};