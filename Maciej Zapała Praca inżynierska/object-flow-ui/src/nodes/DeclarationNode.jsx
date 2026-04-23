import { Handle, Position } from '@xyflow/react';

const nodeStyle = {
    padding: '10px 15px',
    background: '#f9fafb',
    border: '1px solid #d1d5db',
    borderRadius: 8,
    minWidth: 150,
    textAlign: 'center',
    fontFamily: 'monospace',
    fontSize: '14px',
};

export default function DeclarationNode({ data }) {
    const typeString = `${data.type || '?'}${data.isArray ? '[]' : ''}`;
    const nameString = data.name || '...';

    return (
        <div style={nodeStyle}>
            <Handle type="target" position={Position.Top} isConnectable={true} />
            <div style={{ fontWeight: 'bold' }}>
                Deklaracja
            </div>
            <div style={{ marginTop: '5px', color: '#374151', padding: '4px', background: '#fff', borderRadius: '4px', border: '1px solid #e5e7eb' }}>
                <span style={{ color: '#9ca3af' }}>{typeString}</span> {nameString}
            </div>
            <Handle type="source" position={Position.Bottom} isConnectable={true} />
        </div>
    );
}
