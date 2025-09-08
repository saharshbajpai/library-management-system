import React from 'react';

export const Select = ({ children }) => {
  return <div className="relative">{children}</div>;
};

export const SelectTrigger = ({ children, ...props }) => {
  return (
    <button className="border px-4 py-2 w-full text-left" {...props}>
      {children}
    </button>
  );
};

export const SelectValue = ({ value }) => {
  return <span>{value || 'Select...'}</span>;
};

export const SelectContent = ({ children }) => {
  return <div className="absolute bg-white border mt-2">{children}</div>;
};

export const SelectItem = ({ children, onClick }) => {
  return (
    <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer" onClick={onClick}>
      {children}
    </div>
  );
};
