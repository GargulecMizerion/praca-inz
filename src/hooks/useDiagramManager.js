import { useState, useEffect } from 'react';
import useLocalStorage from './useLocalStorage';
import { makeInitialNodesForName, initialEdges } from '../config/flowConfig';

const initialMap = {
    id: 'map-1',
    name: 'Schemat 1',
    nodes: makeInitialNodesForName('Schemat 1'),
    edges: initialEdges,
    symbols: {},
    attributes: {}, // DODAJEMY NOWE POLE
};

export const useDiagramManager = () => {
    const [persistedState, setPersistedState] = useLocalStorage('objectFlowState.v1', {
        maps: [initialMap],
        currentMapId: 'map-1',
        mapCounter: 1,
    });

    const { maps, currentMapId, mapCounter } = persistedState;
    const currentMap = maps.find(m => m.id === currentMapId) || maps[0];

    const [nodes, setNodes] = useState(currentMap.nodes);
    const [edges, setEdges] = useState(currentMap.edges);
    const [symbols, setSymbols] = useState(currentMap.symbols);
    const [attributes, setAttributes] = useState(currentMap.attributes || {}); // DODAJEMY NOWY STAN

    // Synchronizacja stanu hooka z ogólnym stanem map PRZY ZMIANIE MAPY
    useEffect(() => {
        const activeMap = maps.find(m => m.id === currentMapId);
        if (activeMap) {
            setNodes(activeMap.nodes || []);
            setEdges(activeMap.edges || []);
            setSymbols(activeMap.symbols || {});
            setAttributes(activeMap.attributes || {}); // DODAJEMY SYNCHRONIZACJĘ
        }
    }, [currentMapId]);

    // Synchronizacja zmian z powrotem do ogólnego stanu
    useEffect(() => {
        setPersistedState(prevState => ({
            ...prevState,
            maps: prevState.maps.map(m =>
                m.id === currentMapId ? { ...m, nodes, edges, symbols, attributes } : m // DODAJEMY `attributes` DO ZAPISU
            ),
        }));
    }, [nodes, edges, symbols, attributes, currentMapId, setPersistedState]); // DODAJEMY `attributes` DO ZALEŻNOŚCI

    const switchMap = (id) => {
        setPersistedState(prevState => ({ ...prevState, currentMapId: id }));
    };

    const createNewMap = () => {
        const next = mapCounter + 1;
        const id = `map-${next}`;
        const name = `Schemat ${next}`;
        const nodesForMap = makeInitialNodesForName(name);
        const newMap = { id, name, nodes: nodesForMap, edges: [...initialEdges], symbols: {}, attributes: {} };
        setPersistedState(prevState => ({
            maps: [...prevState.maps, newMap],
            currentMapId: id,
            mapCounter: next,
        }));
    };

    const updateMapName = (newName) => {
        setPersistedState(prevState => ({
            ...prevState,
            maps: prevState.maps.map(m =>
                m.id === currentMapId ? { ...m, name: newName } : m
            ),
        }));
        setNodes(nds => nds.map(n => n.id === 'start' ? { ...n, data: { ...n.data, label: newName } } : n));
    };


    return {
        nodes, setNodes,
        edges, setEdges,
        symbols, setSymbols,
        attributes, setAttributes, // ZWRACAMY NOWY STAN I FUNKCJĘ
        maps, currentMapId,
        switchMap, createNewMap,
        updateMapName,
    };
};

