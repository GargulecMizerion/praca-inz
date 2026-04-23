import { useEffect, useState } from 'react';

export function usePersistence(
    maps,
    currentMapId,
    mapCounter,
    nodes,
    edges,
    symbols,
    globalSymbols,
    variableValues,
    functions,
    setMaps,
    setCurrentMapId,
    setMapCounter,
    setNodes,
    setEdges,
    setSymbols,
    setGlobalSymbols,
    setVariableValues,
    setFunctions
) {
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        try {
            const raw = localStorage.getItem('objectFlowState.v1');
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.maps) && parsed.maps.length > 0 && typeof parsed.currentMapId === 'string') {

                    setMaps(parsed.maps);
                    setCurrentMapId(parsed.currentMapId);
                    setMapCounter(parsed.mapCounter || parsed.maps.length);

                    const active = parsed.maps.find((m) => m.id === parsed.currentMapId) || parsed.maps[0];

                    setNodes(active.nodes || []);
                    setEdges(active.edges || []);
                    setSymbols(active.symbols || {});
                    setVariableValues(active.variableValues || {});

                    setGlobalSymbols(parsed.globalSymbols || {});
                    setFunctions(parsed.functions || {});
                }
            }
        } catch (e) {
            console.warn('Nie udało się wczytać stanu z localStorage:', e);
        } finally {
            setHydrated(true);
        }
    }, []);

    useEffect(() => {
        if (!hydrated) {
            return;
        }
        try {

            const toSave = {
                maps: maps,
                currentMapId,
                mapCounter,
                globalSymbols: globalSymbols,
                functions: functions
            };
            localStorage.setItem('objectFlowState.v1', JSON.stringify(toSave));
        } catch (e) {
            console.warn('Nie udało się zapisać stanu do localStorage:', e);
        }
    }, [hydrated, maps, currentMapId, mapCounter, globalSymbols, functions]);

    return { hydrated };
}