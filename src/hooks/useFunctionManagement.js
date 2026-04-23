import { useState } from 'react';

// Hook do zarządzania definicjami funkcji
export function useFunctionManagement(initialFunctions = {}) {
    const [functions, setFunctions] = useState(initialFunctions);

    // Funkcje do tworzenia/aktualizacji (handleSaveFunction, handleUpdateFunction)
    // zostaną w App.jsx, bo wymagają dostępu do setNodes, setEdges etc.
    // Ten hook głównie zarządza stanem `functions`.

    return {
        functions,
        setFunctions,
    };
}
