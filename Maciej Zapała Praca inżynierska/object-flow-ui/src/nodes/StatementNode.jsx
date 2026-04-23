import { Handle, Position } from '@xyflow/react';

function StatementNode({ data }) {
  return (
    <div
      style={{
        minWidth: 140,
        padding: '12px 16px',
        borderRadius: 12,
        border: '2px solid #4b5563',
        background: 'linear-gradient(180deg, #ffffff, #f3f4f6)',
        color: '#111827',
        boxShadow: '0 6px 16px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.6)',
        fontWeight: 600,
      }}
    >
      <Handle type="target" position={Position.Top} id="in" style={{ background: '#6b7280' }} />
      <div style={{ textAlign: 'center' }}>{data?.label ?? 'Instrukcja'}</div>
      <Handle type="source" position={Position.Bottom} id="out" style={{ background: '#2563eb' }} />
    </div>
  );
}

export default StatementNode;
