import { useState, useCallback, useRef } from 'react';
import { getOutgoers } from '@xyflow/react';
import { evaluateCondition, evaluateExpression, parseArrayAccess } from '../utils.js';

const SLEEP_TIME = 80;

export function useExecution(
    nodes,
    edges,
    functions,
    setNodes,
    setLogs,
    maps
) {
    const [isRunning, setIsRunning] = useState(false);
    const isRunningRef = useRef(false);

    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    const resetHighlight = useCallback(() => {
        setNodes((nds) => nds.map((n) => ({
            ...n,
            style: { ...n.style, boxShadow: 'none', transition: 'all 0.3s' },
        })));
    }, [setNodes]);

    const highlightNode = useCallback((nodeId) => {
        setNodes((nds) => nds.map((n) => {
            if (n.id === nodeId) {
                return {
                    ...n,
                    style: {
                        ...n.style,
                        boxShadow: '0 0 0 4px #f59e0b',
                        transition: 'all 0.3s'
                    }
                };
            }
            return {
                ...n,
                style: { ...n.style, boxShadow: 'none' }
            };
        }));
    }, [setNodes]);

    const stopExecution = useCallback(() => {
        isRunningRef.current = false;
        setIsRunning(false);
        resetHighlight();
    }, [resetHighlight]);

    const run = useCallback(async (startNodeId) => {
        if (isRunningRef.current) return;
        isRunningRef.current = true;
        setIsRunning(true);
        setLogs([]);
        resetHighlight();

        const activeNodeIds = new Set(nodes.map(n => n.id));

        const otherNodes = maps
            ? maps.flatMap(m => m.nodes).filter(n => !activeNodeIds.has(n.id))
            : [];

        const allNodes = [...nodes, ...otherNodes];

        const activeEdgeIds = new Set(edges.map(e => e.id));
        const otherEdges = maps
            ? maps.flatMap(m => m.edges).filter(e => !activeEdgeIds.has(e.id))
            : [];
        const allEdges = [...edges, ...otherEdges];

        let memory = {};
        let callStack = [];

        let currentNodeId = startNodeId || nodes.find(n => n.type === 'start')?.id;

        if (!currentNodeId) {
            setLogs(prev => [...prev, { message: "Błąd: Nie znaleziono węzła startowego.", timestamp: Date.now() }]);
            stopExecution();
            return;
        }

        setLogs(prev => [...prev, { message: "--- Rozpoczęcie programu ---", timestamp: Date.now() }]);

        try {
            while (currentNodeId && isRunningRef.current) {
                const currentNode = allNodes.find(n => n.id === currentNodeId);
                if (!currentNode) {
                    break;
                }
                if (nodes.find(n => n.id === currentNodeId)) {
                    highlightNode(currentNodeId);
                }
                await sleep(SLEEP_TIME);
                let nextNodeId = null;
                const outgoers = getOutgoers(currentNode, allNodes, allEdges);
                switch (currentNode.type) {
                    case 'start':
                    case 'join':
                    case 'declaration':
                        if (outgoers.length > 0) nextNodeId = outgoers[0].id;
                        if (currentNode.type === 'declaration') {
                            const { name, type, isArray } = currentNode.data;
                            if (name) {
                                if (isArray) memory[name] = [];
                                else if (type === 'integer' || type === 'double') memory[name] = 0;
                                else if (type === 'boolean') memory[name] = false;
                                else memory[name] = null;
                            }
                        }
                        break;
                    case 'assign':
                        { const { varName, value } = currentNode.data;
                        const normalizedVarName = varName.replace(/\bthis\b/g, '__instance__');
                        const arrayAccess = parseArrayAccess(normalizedVarName);
                        const isNested = normalizedVarName.includes('.') && !arrayAccess;

                        if (arrayAccess) {
                            const { arrayName, indexExpression } = arrayAccess;
                            const idxVal = evaluateExpression(indexExpression, {}, memory);
                            const valToAssign = evaluateExpression(String(value), {}, memory);

                            if (!Number.isInteger(idxVal) || idxVal < 0) {
                                throw new Error(`Nieprawidłowy indeks tablicy: ${idxVal}`);
                            }

                            if (Array.isArray(memory[arrayName])) {
                                const newArr = [...memory[arrayName]];
                                newArr[idxVal] = valToAssign;
                                memory[arrayName] = newArr;
                                setLogs(prev => [...prev, { message: `> ${arrayName}[${idxVal}] = ${JSON.stringify(valToAssign)}`, timestamp: Date.now() }]);
                            } else {
                                setLogs(prev => [...prev, { message: `Błąd: Zmienna ${arrayName} nie jest tablicą.`, timestamp: Date.now() }]);
                            }
                        } else if (isNested) {
                            const path = normalizedVarName.split('.');
                            const rootName = path[0];

                            let valToAssign;
                            const strValue = String(value);
                            if (strValue.startsWith('new ')) {
                                if (currentNode.data.schemaValues) {
                                    valToAssign = {};
                                    for (const [key, expr] of Object.entries(currentNode.data.schemaValues)) {
                                        valToAssign[key] = evaluateExpression(String(expr), {}, memory);
                                    }
                                } else { valToAssign = {}; }
                            } else {
                                valToAssign = evaluateExpression(strValue, {}, memory);
                            }

                            if (memory[rootName]) {
                                let currentObj = memory[rootName];
                                let success = true;
                                for (let i = 1; i < path.length - 1; i++) {
                                    const key = path[i];
                                    if (!currentObj[key]) { currentObj[key] = {}; }
                                    currentObj = currentObj[key];
                                }

                                if (success) {
                                    const lastKey = path[path.length - 1];
                                    currentObj[lastKey] = valToAssign;
                                    setLogs(prev => [...prev, { message: `> ${varName} = ${JSON.stringify(valToAssign)}`, timestamp: Date.now() }]);
                                }
                            } else {
                                setLogs(prev => [...prev, { message: `Błąd: Obiekt ${rootName} jest null lub undefined.`, timestamp: Date.now() }]);
                            }

                        } else {
                            let valToAssign;
                            const strValue = String(value);
                            if (strValue.startsWith('new ')) {
                                if (currentNode.data.schemaValues) {
                                    valToAssign = {};
                                    for (const [key, expr] of Object.entries(currentNode.data.schemaValues)) {
                                        valToAssign[key] = evaluateExpression(String(expr), {}, memory);
                                    }
                                } else {
                                    valToAssign = {};
                                }
                            } else {
                                valToAssign = evaluateExpression(strValue, {}, memory);
                            }

                            memory[normalizedVarName] = valToAssign;

                            const logValue = typeof valToAssign === 'object' ? '[Object]' : JSON.stringify(valToAssign);
                            setLogs(prev => [...prev, { message: `> ${varName} = ${logValue}`, timestamp: Date.now() }]);
                        }

                        if (outgoers.length > 0) nextNodeId = outgoers[0].id;
                        break; }

                    case 'output':
                        const msgExpr = currentNode.data.message;
                        const processedMsgExpr = typeof msgExpr === 'string' ? msgExpr.replace(/\bthis\b/g, '__instance__') : msgExpr;

                        const msgVal = evaluateExpression(processedMsgExpr, {}, memory);
                        const displayMsg = typeof msgVal === 'object' && msgVal !== null ? JSON.stringify(msgVal) : String(msgVal);
                        setLogs(prev => [...prev, { message: displayMsg, timestamp: Date.now() }]);
                        if (outgoers.length > 0) nextNodeId = outgoers[0].id;
                        break;

                    case 'decision':
                        const condition = currentNode.data.condition;
                        const result = evaluateCondition(condition, {}, memory);
                        setLogs(prev => [...prev, { message: `Warunek (${condition}) ? ${result}`, timestamp: Date.now() }]);

                        const edge = allEdges.find(e =>
                            e.source === currentNode.id &&
                            (result ? e.sourceHandle === 'true' : e.sourceHandle === 'false')
                        );
                        if (edge) nextNodeId = edge.target;
                        break;

                    case 'loop':
                        const loopCounterKey = `__loop_${currentNode.id}`;
                        const repsExpr = String(currentNode.data.repetitions);
                        const maxRepetitions = parseInt(evaluateExpression(repsExpr, {}, memory), 10) || 0;

                        if (memory[loopCounterKey] === undefined) {
                            memory[loopCounterKey] = 0;
                        }

                        if (memory[loopCounterKey] < maxRepetitions) {
                            memory[loopCounterKey]++;
                            setLogs(prev => [...prev, { message: `Pętla: ${memory[loopCounterKey]} / ${maxRepetitions}`, timestamp: Date.now() }]);
                            const bodyEdge = allEdges.find(e => e.source === currentNode.id && e.sourceHandle === 'loop-body-start');
                            if (bodyEdge) nextNodeId = bodyEdge.target;
                        } else {
                            delete memory[loopCounterKey];
                            const exitEdge = allEdges.find(e => e.source === currentNode.id && e.sourceHandle === 'out');
                            if (exitEdge) nextNodeId = exitEdge.target;
                        }
                        break;

                    case 'loop-end':
                        const returnEdge = allEdges.find(e => e.source === currentNode.id && e.sourceHandle === 'return');
                        if (returnEdge) nextNodeId = returnEdge.target;
                        break;

                    case 'call':
                        const { functionId, argValues, targetObject } = currentNode.data;
                        const funcDef = functions[functionId];

                        if (funcDef) {
                            const funcStartNode = allNodes.find(n => n.type === 'function-start' && n.data.functionId === functionId);

                            if (funcStartNode) {
                                const functionMemory = {};
                                Object.assign(functionMemory, memory);


                                if (targetObject) {
                                    const instance = evaluateExpression(targetObject, {}, memory);
                                    if (instance && typeof instance === 'object') {
                                        functionMemory['__instance__'] = instance;
                                    } else {
                                        setLogs(prev => [...prev, { message: `Ostrzeżenie: Wywołanie na nieistniejącym obiekcie ${targetObject}`, timestamp: Date.now() }]);
                                    }
                                }

                                if (funcDef.args && argValues) {
                                    funcDef.args.forEach(arg => {
                                        const expr = argValues[arg.name];
                                        if (expr !== undefined && expr !== '') {
                                            const val = evaluateExpression(String(expr), {}, memory);
                                            functionMemory[arg.name] = val;
                                        }
                                    });
                                }

                                const returnPathEdge = allEdges.find(e => e.source === currentNodeId);
                                callStack.push({
                                    returnNodeId: returnPathEdge ? returnPathEdge.target : null,
                                    prevMemory: { ...memory }, // Zapisz stan pamięci
                                    funcName: funcDef.name,
                                    targetObjName: targetObject // Zapamietaj na jakim obiekcie wywołano aby zaktualizować go po powrocie
                                });

                                memory = functionMemory;
                                nextNodeId = funcStartNode.id;
                                setLogs(prev => [...prev, { message: `>>> Wywołanie: ${targetObject ? targetObject + '.' : ''}${funcDef.name}`, timestamp: Date.now() }]);
                            } else {
                                setLogs(prev => [...prev, { message: `Błąd: Nie znaleziono węzła startowego funkcji ${funcDef.name}`, timestamp: Date.now() }]);
                            }
                        } else {
                            setLogs(prev => [...prev, { message: `Błąd: Nie znaleziono funkcji o ID ${functionId}`, timestamp: Date.now() }]);
                        }
                        break;

                    case 'function-start':
                        if (outgoers.length > 0) nextNodeId = outgoers[0].id;
                        break;

                    case 'function-end':
                        if (callStack.length > 0) {
                            const frame = callStack.pop();
                            nextNodeId = frame.returnNodeId;

                            const retValExpr = currentNode.data.returnValue;
                            let returnValue = undefined;
                            if (retValExpr) {
                                returnValue = evaluateExpression(retValExpr, {}, memory);
                            }

                            memory = frame.prevMemory;

                            if (returnValue !== undefined) {
                                setLogs(prev => [...prev, { message: `<<< Powrót (wynik: ${JSON.stringify(returnValue)})`, timestamp: Date.now() }]);
                            } else {
                                setLogs(prev => [...prev, { message: `<<< Powrót`, timestamp: Date.now() }]);
                            }
                        } else {
                            nextNodeId = null;
                        }
                        break;

                    case 'finish':
                        setLogs(prev => [...prev, { message: "--- Koniec programu ---", timestamp: Date.now() }]);
                        nextNodeId = null;
                        break;

                    default:
                        if (outgoers.length > 0) nextNodeId = outgoers[0].id;
                        break;
                }

                currentNodeId = nextNodeId;
            }
        } catch (error) {
            setLogs(prev => [...prev, { message: `Błąd krytyczny: ${error.message}`, timestamp: Date.now() }]);
        } finally {
            stopExecution();
        }

    }, [nodes, edges, functions, setNodes, setLogs, stopExecution, maps]);

    return { run, stopExecution, isRunning };
}