import React from 'react';
import './styles.css';

export const Chart = ({ data, className = '' }) => {
  // data is array of numbers
  const max = data ? Math.max(...data) : 100;
  
  return (
    <div className={`ui-chart ${className}`}>
      {data && data.map((value, index) => (
        <div
          key={index}
          className="ui-chart-bar"
          style={{ 
            height: `${(value / max) * 100}%`,
            backgroundColor: `hsl(${index * 40}, 70%, 50%)`
          }}
          title={value}
        />
      ))}
    </div>
  );
};
