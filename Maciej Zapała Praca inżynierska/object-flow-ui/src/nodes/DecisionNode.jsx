import { Handle, Position } from '@xyflow/react';
import React from 'react';

function DecisionNode({ data }) {

    const getResultColor = () => {
        if (data.evaluationResult === true) return '#10b981'; // Zielony
        if (data.evaluationResult === false) return '#ef4444'; // Czerwony
        if (data.evaluationResult) return '#f59e0b'; // Pomarańczowy
        return '#6b7280'; // Szary
    };


    const size = 180;
    const squareSize = 120;

    return (
        <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>


            <div
                style={{
                    position: 'absolute',
                    width: squareSize,
                    height: squareSize,
                    background: 'linear-gradient(135deg, #faf5ff, #ede9fe)',
                    border: data.error ? '2px solid #ef4444' : '2px solid #8b5cf6',
                    borderRadius: 14,
                    transform: 'rotate(45deg)',
                    boxShadow: '0 8px 20px rgba(139, 92, 246, 0.15)',
                    zIndex: 0,
                }}
            />


            <div style={{ zIndex: 1, position: 'relative', textAlign: 'center', pointerEvents: 'none', padding: 10 }}>
                <div style={{
                    color: '#7c3aed',
                    fontWeight: 800,
                    fontSize: 10,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: 4
                }}>
                    WARUNEK
                </div>
                <div style={{
                    color: '#4c1d95',
                    fontWeight: 600,
                    fontSize: 13,
                    fontFamily: 'monospace',
                    background: 'rgba(255,255,255,0.5)',
                    padding: '2px 6px',
                    borderRadius: 4,
                    maxWidth: 130,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                }}>
                    {data.condition || '?'}
                </div>
                <div style={{
                    marginTop: 4,
                    fontSize: 11,
                    fontWeight: 700,
                    color: getResultColor(),
                    height: 16,
                    lineHeight: '16px'
                }}>
                    {data.evaluationResult !== undefined && data.condition ? String(data.evaluationResult) : ''}
                </div>
            </div>

            <Handle
                type="target"
                position={Position.Top}
                id="in"
                style={{ background: '#8b5cf6', top: 10, zIndex: 10 }}
            />

            <Handle
                type="source"
                position={Position.Left}
                id="false"
                style={{ background: '#ef4444', left: 10, zIndex: 10 }}
            />
            <div style={{
                position: 'absolute', left: -15, top: '50%', transform: 'translateY(-50%)',
                fontSize: 10, color: '#b91c1c', fontWeight: 700,
                textShadow: '0 0 2px white'
            }}>
                FAŁSZ
            </div>

            <Handle
                type="source"
                position={Position.Right}
                id="true"
                style={{ background: '#10b981', right: 10, zIndex: 10 }}
            />
            <div style={{
                position: 'absolute', right: -25, top: '50%', transform: 'translateY(-50%)',
                fontSize: 10, color: '#047857', fontWeight: 700,
                textShadow: '0 0 2px white'
            }}>
                PRAWDA
            </div>
        </div>
    );
}

export default DecisionNode;