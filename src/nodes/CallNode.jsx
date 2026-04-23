import { Handle, Position } from '@xyflow/react';
import React from 'react';

function CallNode({ data }) {
    // Formatuj argumenty do wyświetlenia
    const formatArgs = () => {
        if (!data.argValues || Object.keys(data.argValues).length === 0) return '()';
        const entries = Object.entries(data.argValues);
        // Skrócona wersja, jeśli jest dużo argumentów
        if (entries.length > 2) {
            return `(${entries[0][1]}, ${entries[1][1]}, ...)`;
        }
        return `(${entries.map(([key, val]) => val).join(', ')})`;
    };

    return (
        <div style={{
            background: 'linear-gradient(180deg, #e5e7eb, #d1d5db)',
            border: '2px solid #4b5563',
            borderRadius: 12,
            padding: '15px',
            width: 220,
            textAlign: 'center',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        }}>
            <Handle type="target" position={Position.Top} id="in" style={{ background: '#4b5563' }} />
            <div style={{ fontWeight: 700, color: '#1f2937' }}>
                Wywołaj Funkcję
            </div>
            <div style={{
                marginTop: 8,
                fontSize: 14,
                color: '#374151',
                fontWeight: 600,
                fontFamily: 'monospace',
                wordBreak: 'break-word'
            }}>
                {/* NOWOŚĆ: Wyświetlanie obiektu docelowego */}
                {data.targetObject ? <span style={{color: '#be185d'}}>{data.targetObject}.</span> : ''}
                {data.functionName || 'Wybierz funkcję...'}
                {formatArgs()}
            </div>
            <Handle type="source" position={Position.Bottom} id="out" style={{ background: '#4b5563' }} />
        </div>
    );
}

export default CallNode;