import { Handle, Position } from '@xyflow/react';
import React from 'react';

function FunctionStartNode({ data }) {
    return (
        <div style={{
            background: '#f3f4f6',
            border: '2px solid #4b5563',
            borderRadius: 12,
            padding: '15px 20px',
            width: 250,
            textAlign: 'center',
        }}>
            {/* ZMIANA: Wyświetlanie nazwy i typu zwracanego */}
            <div style={{
                fontWeight: 800,
                color: '#111827',
                fontSize: 16,
                marginBottom: 10,
                fontFamily: 'monospace', // Lepsze dla składni
                wordBreak: 'break-all' // W razie długiej nazwy
            }}>
                {data.name || 'Brak nazwy'}(...): <em style={{fontWeight: 600, color: '#374151'}}>{data.returnType || 'void'}</em>
            </div>

            <div style={{ fontSize: 13, color: '#374151', textAlign: 'left' }}>
                <strong>Argumenty:</strong>
                {data.args && data.args.length > 0 ? (
                    <ul style={{ margin: '5px 0 0', paddingLeft: 20 }}>
                        {data.args.map((arg, index) => (
                            <li key={index}>
                                {arg.name}: <em>{arg.type}</em>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div style={{ fontStyle: 'italic', marginTop: 4 }}>Brak</div>
                )}
            </div>
            <Handle type="source" position={Position.Bottom} id="out" style={{ background: '#4b5563' }} />
        </div>
    );
}

export default FunctionStartNode;