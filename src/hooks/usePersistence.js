import { useEffect, useState } from 'react';

export function usePersistence(
    // Stany do zapisu
    maps,
    currentMapId,
    mapCounter,
    nodes,
    edges,
    symbols,
    globalSymbols,
    variableValues,
    functions,
    // Settery do wczytania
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

    // Efekt do WCZYTYWANIA stanu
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

                    // Wczytaj dane lokalne mapy
                    setNodes(active.nodes || []);
                    setEdges(active.edges || []);
                    setSymbols(active.symbols || {});
                    setVariableValues(active.variableValues || {});

                    // Wczytaj dane globalne (z korzenia, jeśli istnieją)
                    setGlobalSymbols(parsed.globalSymbols || {});
                    setFunctions(parsed.functions || {});
                }
            }
        } catch (e) {
            console.warn('Nie udało się wczytać stanu z localStorage:', e);
        } finally {
            setHydrated(true);
        }
        // Uruchom ten efekt tylko raz przy montowaniu komponentu
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Efekt do ZAPISYWANIA stanu
    useEffect(() => {
        if (!hydrated) {
            return; // Nie zapisuj, dopóki nie wczytano stanu
        }
        try {
            // 'maps' jest już aktualizowane przez `useEffect` w App.jsx
            const toSave = {
                maps: maps, // Zapisz aktualną tablicę map
                currentMapId,
                mapCounter,
                globalSymbols: globalSymbols, // Zapisz stan globalny na zewnątrz
                functions: functions // Zapisz stan globalny na zewnątrz
            };
            localStorage.setItem('objectFlowState.v1', JSON.stringify(toSave));
        } catch (e) {
            console.warn('Nie udało się zapisać stanu do localStorage:', e);
        }
        // Zapisuj, gdy zmienią się jakiekolwiek dane, które są częścią zapisu
    }, [hydrated, maps, currentMapId, mapCounter, globalSymbols, functions]);

    return { hydrated };
}