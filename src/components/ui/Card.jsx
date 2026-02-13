import React from 'react';
import './styles.css';

export const Card = ({ title, description, children, className = '', ...props }) => {
  return (
    <div className={`ui-card ${className}`} {...props}>
      {(title || description) && (
        <div className="ui-card-header">
          {title && <h3 className="ui-card-title">{title}</h3>}
          {description && <p className="ui-card-description">{description}</p>}
        </div>
      )}
      <div className="ui-card-content">
        {children}
      </div>
    </div>
  );
};
