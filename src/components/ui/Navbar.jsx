import React from 'react';
import './styles.css';

export const Navbar = ({ logo, links, className = '' }) => {
  return (
    <nav className={`ui-navbar ${className}`}>
      <div className="ui-navbar-brand">{logo || 'Brand'}</div>
      <div className="ui-navbar-links">
        {links && links.map((link, index) => (
          <a key={index} href={link.href || '#'} className="ui-navbar-link">
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  );
};
