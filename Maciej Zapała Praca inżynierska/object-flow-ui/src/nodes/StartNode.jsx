import { Handle, Position } from '@xyflow/react';
import BaseCircleNode from './BaseCircleNode.jsx';

function StartNode({ data }) {
  return (
    <BaseCircleNode data={data}>
      <Handle
        type="source"
        position={Position.Bottom}
        id="out"
        style={{ background: '#22c55e' }}
      />
    </BaseCircleNode>
  );
}

export default StartNode;
