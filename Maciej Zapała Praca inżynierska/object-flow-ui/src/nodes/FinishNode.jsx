import { Handle, Position } from '@xyflow/react';
import BaseCircleNode from './BaseCircleNode.jsx';

function FinishNode({ data }) {
    return (
        <BaseCircleNode data={data}>
            <Handle
                type="target"
                position={Position.Top}
                id="in"
                style={{ background: '#f97316' }}
            />
        </BaseCircleNode>
    );
}

export default FinishNode;
