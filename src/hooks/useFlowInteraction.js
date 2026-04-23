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
            // Sprawdź, czy uchwyt źródłowy lub docelowy jest już zajęty
            const isHandleAlreadyConnected = edges.some(
                (edge) =>
                    // Czy istnieje już krawędź wychodząca z tego samego uchwytu źródłowego?
                    (edge.source === connection.source && edge.sourceHandle === connection.sourceHandle) ||
                    // Czy istnieje już krawędź wchodząca do tego samego uchwytu docelowego?
                    (edge.target === connection.target && edge.targetHandle === connection.targetHandle)
            );

            // Jeśli uchwyt NIE jest zajęty, zwróć true (połączenie jest prawidłowe)
            return !isHandleAlreadyConnected;
        },
        [edges] // Funkcja zależy tylko od aktualnego stanu krawędzi
    );

    return { onNodesChange, onEdgesChange, onConnect, isValidConnection };
};