import { useState } from 'react';

// Hook do zarządzania definicjami funkcji
export function useFunctionManagement(initialFunctions = {}) {
    const [functions, setFunctions] = useState(initialFunctions);


    return {
        functions,
        setFunctions,
    };
}
