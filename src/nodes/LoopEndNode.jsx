import { Handle, Position } from '@xyflow/react';
import React from 'react';

function LoopEndNode() {
    return (
        <div style={{
            width: 30,
            height: 30,
            background: '#ecfeff',
            border: '2px solid #0891b2',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 14,
            color: '#0891b2',
            fontWeight: 700,
            boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
            position: 'relative' // Ważne dla pozycjonowania etykiety
        }}>
            ⟳

            {/* NOWOŚĆ: Etykieta pod węzłem */}
            <div style={{
                position: 'absolute',
                bottom: -20,
                left: '50%',
                transform: 'translateX(-50%)',
                fontSize: 10,
                color: '#0891b2',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                background: 'rgba(255,255,255,0.8)', // Lekkie tło dla czytelności
                padding: '0 2px',
                borderRadius: 2
            }}>
                Koniec ciała pętli
            </div>

            {/* Wejście z ciała pętli (od góry) */}
            <Handle
                type="target"
                position={Position.Top}
                id="in"
                style={{ background: '#0891b2' }}
            />
            {/* Wyjście powrotne do głównego węzła pętli (w lewo) */}
            <Handle
                type="source"
                position={Position.Left}
                id="return"
                style={{ background: '#0891b2' }}
            />
        </div>
    );
}

export default LoopEndNode;