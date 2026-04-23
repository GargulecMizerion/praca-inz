import {Handle, Position} from "@xyflow/react";

function CircleNode({ data }) {
    return (
        <div
            style={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                border: '2px solid #555',
                backgroundColor: '#eee',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                color: '#333',
                position: 'relative',
            }}
        >

            <Handle
                type="target"
                position={Position.Left}
                id="in"
                style={{ background: '#f97316' }}
            />
            {data.label}

            <Handle
                type="source"
                position={Position.Right}
                id="out"
                style={{ background: '#22c55e' }}
            />
        </div>
    );
}

export default CircleNode;