import { useState, useCallback } from 'react';
import { applyNodeChanges, applyEdgeChanges, addEdge } from '@xyflow/react';

// Hook do zarządzania węzłami, krawędziami i podstawowymi interakcjami React Flow
export function useFlowState(initialNodes, initialEdges) {
    const [nodes, setNodes] = useState(initialNodes);
    const [edges, setEdges] = useState(initialEdges);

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

    // Walidacja połączeń (przeniesiona z App.jsx)
    const isValidConnection = useCallback((connection) => {
        const { source, sourceHandle } = connection;
        const sourceNode = nodes.find((node) => node.id === source);

        // Ograniczenia dla węzła Decision
        if (sourceNode?.type === 'decision' && (sourceHandle === 'true' || sourceHandle === 'false')) {
            const isAlreadyConnected = edges.some((edge) => edge.source === source && edge.sourceHandle === sourceHandle);
            return !isAlreadyConnected;
        }
        // Ograniczenia dla węzła Loop (wyjście ciała)
        if (sourceNode?.type === 'loop' && sourceHandle === 'loop-body-start') {
            const isAlreadyConnected = edges.some((edge) => edge.source === source && edge.sourceHandle === sourceHandle);
            return !isAlreadyConnected;
        }
        // Ograniczenia dla węzła Loop (wejście ciała)
        const targetNode = nodes.find((node) => node.id === connection.target);
        if (targetNode?.type === 'loop' && connection.targetHandle === 'loop-body-end') {
            const isAlreadyConnected = edges.some((edge) => edge.target === connection.target && edge.targetHandle === connection.targetHandle);
            return !isAlreadyConnected;
        }
        return true; // Domyślnie zezwalaj
    }, [nodes, edges]); // Zależności od nodes i edges

    return {
        nodes,
        setNodes,
        edges,
        setEdges,
        onNodesChange,
        onEdgesChange,
        onConnect,
        isValidConnection,
    };
}
