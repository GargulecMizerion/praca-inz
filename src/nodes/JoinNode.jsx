// src/nodes/JoinNode.jsx

import { Handle, Position } from '@xyflow/react';

function JoinNode() {
    return (
        <div style={{
            width: 24,
            height: 24,
            background: '#ede9fe',
            border: '2px solid #7c3aed',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        }}>
            {/* Uchwyt wejściowy - domyślnie przyjmuje wiele połączeń */}
            <Handle
                type="target"
                position={Position.Top}
                id="in"
                style={{ background: '#7c3aed', top: -5 }}
            />
            {/* Uchwyt wyjściowy */}
            <Handle
                type="source"
                position={Position.Bottom}
                id="out"
                style={{ background: '#7c3aed', bottom: -5 }}
            />
        </div>
    );
}

export default JoinNode;