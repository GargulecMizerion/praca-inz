import { Handle, Position } from '@xyflow/react';
import React from 'react';

function LoopNode({ data }) {
    return (
        <div style={{
            background: 'linear-gradient(180deg, #ecfeff, #cffafe)',
            border: '2px solid #0891b2',
            borderRadius: 12,
            padding: '15px',
            width: 200,
            textAlign: 'center',
            boxShadow: '0 4px 12px rgba(8,145,178,0.15)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            position: 'relative',
        }}>

            <Handle type="target" position={Position.Top} id="in" style={{ background: '#0891b2' }} />

            <div style={{ fontWeight: 700, color: '#164e63', marginBottom: 4 }}>
                Pętla FOR
            </div>
            <div style={{ fontSize: 12, color: '#155e75', fontFamily: 'monospace', background: 'rgba(255,255,255,0.5)', padding: '2px 6px', borderRadius: 4 }}>
                {data.repetitions ? (isNaN(data.repetitions) ? data.repetitions : `${data.repetitions} razy`) : 'N razy'}
            </div>


            <Handle
                type="source"
                position={Position.Right}
                id="loop-body-start"
                style={{ background: '#0891b2', top: '50%' }}
            />
            <div style={{ position: 'absolute', right: -70, top: '50%', transform: 'translateY(-50%)', fontSize: 10, color: '#0891b2', fontWeight: 600, whiteSpace: 'nowrap' }}>
                Start Pętli →
            </div>

            <Handle
                type="target"
                position={Position.Left}
                id="back"
                style={{ background: '#0891b2', top: '50%' }}
            />

            <Handle type="source" position={Position.Bottom} id="out" style={{ background: '#0891b2' }} />
            <div style={{ position: 'absolute', bottom: -20, left: '50%', transform: 'translateX(-50%)', fontSize: 10, color: '#0891b2', fontWeight: 600, whiteSpace: 'nowrap' }}>
                Po zakończeniu ↓
            </div>
        </div>
    );
}

export default LoopNode;