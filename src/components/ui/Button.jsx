import React from 'react';
import './styles.css';

export const Button = ({ variant = 'primary', size = 'medium', className = '', onClick, children, ...props }) => {
  const baseClass = `ui-button ui-button-${variant} ui-button-${size} ${className}`;
  return (
    <button className={baseClass} onClick={onClick} {...props}>
      {children}
    </button>
  );
};
