import { Handle, Position } from '@xyflow/react';
import React from 'react';

function OutputNode({ data }) {
    return (
        <div style={{
            background: 'linear-gradient(180deg, #fff7ed, #ffedd5)',
            border: '2px solid #f97316',
            borderRadius: 12,
            padding: '10px 15px',
            minWidth: 180,
            textAlign: 'center',
            boxShadow: '0 4px 12px rgba(249,115,22,0.15)',
            color: '#9a3412',
            fontSize: 13,
            position: 'relative',
        }}>
            <Handle type="target" position={Position.Top} id="in" style={{ background: '#f97316' }} />

            <div style={{
                textTransform: 'uppercase',
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: '0.05em',
                marginBottom: 4,
                opacity: 0.8
            }}>
                WYPISZ (PRINT)
            </div>

            <div style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: 14 }}>
                {data.message ? data.message : <span style={{fontStyle: 'italic', opacity: 0.5}}>...</span>}
            </div>

            <Handle type="source" position={Position.Bottom} id="out" style={{ background: '#f97316' }} />
        </div>
    );
}

export default OutputNode;