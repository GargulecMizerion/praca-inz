import { Handle, Position } from '@xyflow/react';
import React from 'react';

function AssignNode({ data }) {
    const formatDisplayValue = (value) => {
        if (typeof value === 'string') {
            return value;
        }
        if (typeof value === 'number' || typeof value === 'boolean') {
            return String(value);
        }
        if (value === null || value === undefined) {
            return "''";
        }

        if (typeof value === 'object') {
            return '[object]';
        }
        return String(value);
    };

    const displayValue = formatDisplayValue(data.value);
    const displayText = `${data.varName || '?'} = ${displayValue}`;

    const nodeStyle = {
        background: 'linear-gradient(180deg, #eef2ff, #e0e7ff)',
        border: data.error ? '2px solid #ef4444' : '2px solid #4f46e5', // Czerwona ramka przy błędzie
        borderRadius: 10,
        padding: '10px 15px',
        minWidth: 180,
        maxWidth: 350,
        textAlign: 'center',
        boxShadow: '0 4px 12px rgba(79,70,229,0.1)',
        fontSize: 13,
        color: '#312e81',
        position: 'relative',
        wordWrap: 'break-word',
    };

    return (
        <div style={nodeStyle}>
            <Handle type="target" position={Position.Top} id="in" style={{ background: '#4f46e5' }} />
            <div style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                {displayText}
            </div>
            {data.error && (
                <div style={{ color: '#ef4444', fontSize: 10, marginTop: 4 }}>Błąd przypisania!</div>
            )}
            <Handle type="source" position={Position.Bottom} id="out" style={{ background: '#4f46e5' }} />
        </div>
    );
}

export default AssignNode;