import React from 'react';
import './styles.css';

export const Sidebar = ({ items, activeItem, onSelect, className = '' }) => {
  return (
    <div className={`ui-sidebar ${className}`}>
      {items && items.map((item, index) => (
        <a
          key={index}
          href="#"
          className={`ui-sidebar-item ${activeItem === item.label ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            if (onSelect) onSelect(item.label);
          }}
        >
          {item.icon && <span>{item.icon}</span>}
          <span>{item.label}</span>
        </a>
      ))}
    </div>
  );
};
