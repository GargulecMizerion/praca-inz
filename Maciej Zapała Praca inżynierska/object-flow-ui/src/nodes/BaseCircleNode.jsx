import React from 'react';

function BaseCircleNode({ data, children }) {
  return (
    <div
      style={{
        width: 80,
        height: 80,
        borderRadius: '50%',
        border: '2px solid #555',
        backgroundColor: '#eee',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: '#333',
        position: 'relative',
      }}
    >
      {children}
      {data?.label}
    </div>
  );
}

export default BaseCircleNode;
