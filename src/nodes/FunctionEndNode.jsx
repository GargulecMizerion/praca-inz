import { Handle, Position } from '@xyflow/react';
import React from 'react';

function FunctionEndNode({ data }) {
    // Sprawdź, czy zdefiniowano wartość zwracaną
    const hasReturnValue = data.returnValue !== undefined && data.returnValue !== '';

    return (
        <div style={{
            background: '#f3f4f6',
            border: data.error ? '2px solid #ef4444' : '2px solid #4b5563',
            borderRadius: '50%', // Domyślnie koło
            // Jeśli jest return, rozszerzamy kształt, aby zmieścić tekst
            width: hasReturnValue ? 'auto' : 80,
            minWidth: 80,
            height: 80,
            padding: hasReturnValue ? '0 15px' : 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            color: '#1f2937'
        }}>
            <div style={{ fontWeight: 700 }}>Koniec</div>

            {/* Wyświetl wartość zwracaną, jeśli istnieje */}
            {hasReturnValue && (
                <div style={{
                    fontSize: 11,
                    fontFamily: 'monospace',
                    marginTop: 4,
                    color: '#4b5563',
                    maxWidth: 100,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                }}>
                    Return: <strong>{data.returnValue}</strong>
                </div>
            )}

            <Handle type="target" position={Position.Top} id="in" style={{ background: '#4b5563' }} />
        </div>
    );
}

export default FunctionEndNode;