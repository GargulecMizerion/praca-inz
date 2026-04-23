import { useState, useMemo, useCallback } from 'react';

const makeInitialNodesForName = (name) => [
    { id: 'start', position: { x: 100, y: 100 }, type: 'start', data: { label: name } },
    { id: 'end', position: { x: 400, y: 100 }, type: 'finish', data: { label: 'Koniec' } },
];
const initialEdges = [{ id: 'e1', source: 'start', target: 'end', label: 'kliknij, by dodać węzeł' }];

export function useMapManagement(
    initialMaps,
    setNodes,
    setEdges,
    setSymbols,
    // POPRAWKA: Ustalona kolejność zgodna z App.jsx: najpierw GlobalSymbols, potem VariableValues
    setGlobalSymbols,
    setVariableValues,
    setFunctions
) {
    const [maps, setMaps] = useState(initialMaps);
    const [currentMapId, setCurrentMapId] = useState(initialMaps[0].id);
    const [mapCounter, setMapCounter] = useState(initialMaps.length);

    const schemaNamesAsTypes = useMemo(() => maps.map(m => m.name), [maps]);

    const switchMapInternal = useCallback((id) => {
        const targetMap = maps.find((m) => m.id === id);
        if (!targetMap) return;

        setCurrentMapId(id);

        setNodes(targetMap.nodes || []);
        setEdges(targetMap.edges || []);
        setSymbols(targetMap.symbols || {});

        // Teraz setGlobalSymbols faktycznie ustawia symbole globalne
        setGlobalSymbols(targetMap.globalSymbols || {});
        // A setVariableValues ustawia wartości
        setVariableValues(targetMap.variableValues || {});

        setFunctions(targetMap.functions || {});

    }, [maps, setNodes, setEdges, setSymbols, setGlobalSymbols, setVariableValues, setFunctions, setCurrentMapId]);

    const createNewMap = useCallback(() => {
        const next = mapCounter + 1;
        const id = `map-${next}`;
        const name = `Schemat ${next}`;
        const newMapData = {
            id,
            name,
            nodes: makeInitialNodesForName(name),
            edges: [...initialEdges],
            symbols: {},
            globalSymbols: {},
            variableValues: {},
            functions: {},
        };

        setMaps((ms) => [...ms, newMapData]);
        setMapCounter(next);

        // Ręczne przełączenie, aby uniknąć opóźnień stanu maps
        setCurrentMapId(id);
        setNodes(newMapData.nodes);
        setEdges(newMapData.edges);
        setSymbols({});
        setGlobalSymbols({});
        setVariableValues({});
        setFunctions({});

    }, [mapCounter, setMaps, setMapCounter, setNodes, setEdges, setSymbols, setGlobalSymbols, setVariableValues, setFunctions, setCurrentMapId]);


    return {
        maps,
        setMaps,
        currentMapId,
        setCurrentMapId,
        mapCounter,
        setMapCounter,
        schemaNamesAsTypes,
        createNewMap,
        switchMapInternal,
    };
}