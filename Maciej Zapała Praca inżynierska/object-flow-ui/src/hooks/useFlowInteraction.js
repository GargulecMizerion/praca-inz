import { useCallback } from 'react';
import { applyNodeChanges, applyEdgeChanges, addEdge } from '@xyflow/react';

export const useFlowInteraction = (nodes, setNodes, edges, setEdges) => {
    const onNodesChange = useCallback(
        (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
        [setNodes]
    );

    const onEdgesChange = useCallback(
        (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
        [setEdges]
    );

    const onConnect = useCallback(
        (params) => setEdges((eds) => addEdge({ ...params }, eds)),
        [setEdges]
    );

    const isValidConnection = useCallback(
        (connection) => {
            const isHandleAlreadyConnected = edges.some(
                (edge) =>
                    (edge.source === connection.source && edge.sourceHandle === connection.sourceHandle) ||
                    (edge.target === connection.target && edge.targetHandle === connection.targetHandle)
            );

            return !isHandleAlreadyConnected;
        },
        [edges]
    );

    return { onNodesChange, onEdgesChange, onConnect, isValidConnection };
};