import { useState, useCallback } from 'react';

// Hook do zarządzania symbolami (zmienne globalne, lokalne, wartości)
export function useSymbolManagement(initialSymbols = {}, initialGlobalSymbols = {}, initialVariableValues = {}) {
    const [symbols, setSymbols] = useState(initialSymbols); // Zmienne lokalne
    const [globalSymbols, setGlobalSymbols] = useState(initialGlobalSymbols); // Zmienne globalne
    const [variableValues, setVariableValues] = useState(initialVariableValues); // Aktualne wartości

    const handleRemoveGlobalSymbol = useCallback((symbolName) => {
        setGlobalSymbols(currentSymbols => {
            const newSymbols = { ...currentSymbols };
            delete newSymbols[symbolName];
            return newSymbols;
        });
        // Opcjonalnie usuwamy wartość
        setVariableValues(currentValues => {
            const newValues = { ...currentValues };
            delete newValues[symbolName];
            return newValues;
        })
    }, [setGlobalSymbols, setVariableValues]);

    return {
        symbols,
        setSymbols,
        globalSymbols,
        setGlobalSymbols,
        variableValues,
        setVariableValues,
        handleRemoveGlobalSymbol,
    };
}
