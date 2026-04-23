import { useState, useCallback, useEffect, useMemo } from 'react';
import {
    ReactFlow,
    applyNodeChanges,
    applyEdgeChanges,
    Background,
    Controls,
    MiniMap,
    addEdge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import React from 'react';

import StartNode from './nodes/StartNode.jsx';
import FinishNode from './nodes/FinishNode.jsx';
import DeclarationNode from './nodes/DeclarationNode.jsx';
import AssignNode from './nodes/AssignNode.jsx';
import DecisionNode from './nodes/DecisionNode.jsx';
import LoopNode from './nodes/LoopNode.jsx';
import LoopEndNode from './nodes/LoopEndNode.jsx';
import JoinNode from './nodes/JoinNode.jsx';
import SchemaSettingsModal from './components/SchemaSettingsModal.jsx';
import EditNodeModal from './components/EditNodeModal.jsx';
import JsonDisplayModal from './components/JsonDisplayModal.jsx';
import FunctionDefinitionModal from './components/FunctionDefinitionModal.jsx';
import FunctionStartNode from './nodes/FunctionStartNode.jsx';
import FunctionEndNode from './nodes/FunctionEndNode.jsx';
import CallNode from './nodes/CallNode.jsx';
import OutputNode from './nodes/OutputNode.jsx';
import Console from './components/Console.jsx';

import {
    getPredecessorNodes,
    getVariablesFromCondition,
    findEnclosingFunctionStart,
    isValidIdentifierName,
    isValidSchemaName,
    evaluateCondition,
    evaluateExpression,
    parseArrayAccess
} from './utils.js';
import { useFlowState } from './hooks/useFlowState.js';
import { useSymbolManagement } from './hooks/useSymbolManagement.js';
import { useFunctionManagement } from './hooks/useFunctionManagement.js';
import { useMapManagement } from './hooks/useMapManagement.js';
import { useModalState } from './hooks/useModalState.js';
import { usePersistence } from './hooks/usePersistence.js';
import { useExecution } from './hooks/useExecution.js';


const makeInitialNodesForName = (name) => [
    { id: 'start', position: { x: 100, y: 100 }, type: 'start', data: { label: name } },
    { id: 'end', position: { x: 400, y: 100 }, type: 'finish', data: { label: 'Koniec' } },
];

const nodeTypes = {
    start: StartNode,
    finish: FinishNode,
    declaration: DeclarationNode,
    assign: AssignNode,
    decision: DecisionNode,
    loop: LoopNode,
    'loop-end': LoopEndNode,
    join: JoinNode,
    'function-start': FunctionStartNode,
    'function-end': FunctionEndNode,
    call: CallNode,
    output: OutputNode,
};

const initialMap = { id: 'map-1', name: 'Schemat 1', nodes: makeInitialNodesForName('Schemat 1'), edges: [{ id: 'e1', source: 'start', target: 'end', label: 'kliknij, by dodać węzeł' }], symbols: {}, globalSymbols: {}, variableValues: {}, functions: {} };

const basicTypes = ['integer', 'double', 'string', 'boolean'];

export default function App() {
    // --- Inicjalizacja Hooków ---
    const {
        nodes, setNodes, edges, setEdges, onNodesChange, onEdgesChange, onConnect
    } = useFlowState(initialMap.nodes, initialMap.edges);

    const {
        symbols, setSymbols, globalSymbols, setGlobalSymbols, variableValues, setVariableValues, handleRemoveGlobalSymbol
    } = useSymbolManagement(initialMap.symbols, initialMap.globalSymbols, initialMap.variableValues);

    const { functions, setFunctions } = useFunctionManagement(initialMap.functions);

    const {
        maps, setMaps, currentMapId, setCurrentMapId, mapCounter, setMapCounter, schemaNamesAsTypes, createNewMap, switchMapInternal
    } = useMapManagement(
        [initialMap],
        setNodes, setEdges, setSymbols, setGlobalSymbols, setVariableValues, setFunctions
    );

    const {
        schemaModalOpen, setSchemaModalOpen, jsonModalOpen, setJsonModalOpen, functionModalOpen, setFunctionModalOpen,
        editModal, setEditModal, toastMsg, showToast, varsForm, setVarsForm, schemaNameInput, setSchemaNameInput,
        nodeForm, setNodeForm, generatedJson, setGeneratedJson, editingFunctionId, setEditingFunctionId,
        functionInitialData, setFunctionInitialData, handleEditModalCancel, handleSchemaCancel, handleCloseFunctionModal
    } = useModalState();

    const { hydrated } = usePersistence(
        maps, currentMapId, mapCounter, nodes, edges, symbols, globalSymbols, variableValues, functions,
        setMaps, setCurrentMapId, setMapCounter, setNodes, setEdges, setSymbols, setGlobalSymbols, setVariableValues, setFunctions
    );

    const [menu, setMenu] = useState({ visible: false, x: 0, y: 0, edge: null });
    const [logs, setLogs] = useState([]);

    const allFunctions = useMemo(() => {
        const aggregated = {};
        maps.forEach(m => {
            if (m.functions) {
                Object.assign(aggregated, m.functions);
            }
        });
        Object.assign(aggregated, functions);
        return aggregated;
    }, [maps, functions]);

    const { run, stopExecution, isRunning } = useExecution(
        nodes,
        edges,
        allFunctions,
        setNodes,
        setLogs,
        maps
    );

    const onEdgeClick = useCallback((event, edge) => { event.preventDefault(); event.stopPropagation(); setMenu({ visible: true, x: event.clientX, y: event.clientY, edge: edge }); }, []);
    const onPaneClick = useCallback(() => setMenu({ visible: false, x: 0, y: 0, edge: null }), []);

    useEffect(() => {
        if (!hydrated) return;
        setMaps(prevMaps =>
            prevMaps.map(m =>
                m.id === currentMapId
                    ? { ...m, nodes, edges, symbols, globalSymbols, variableValues, functions }
                    : m
            )
        );
    }, [nodes, edges, symbols, globalSymbols, variableValues, functions, currentMapId, hydrated, setMaps]);


    useEffect(() => {
        if (!hydrated || isRunning) return;

        const validationContext = { ...globalSymbols, ...variableValues };

        const mockInstance = {};
        Object.entries(globalSymbols).forEach(([key, val]) => {
            if (val.isArray) mockInstance[key] = [];
            else if (val.type === 'integer' || val.type === 'double') mockInstance[key] = 0;
            else if (val.type === 'boolean') mockInstance[key] = false;
            else mockInstance[key] = null;
        });
        validationContext['__instance__'] = mockInstance;

        setNodes(nds =>
            nds.map(node => {
                if (node.type === 'decision') {
                    const evaluationResult = evaluateCondition(node.data.condition, validationContext, {});
                    if (node.data.evaluationResult !== evaluationResult || node.data.evaluationResult === undefined) {
                        return { ...node, data: { ...node.data, evaluationResult } };
                    }
                }
                return node;
            })
        );
    }, [variableValues, globalSymbols, hydrated, setNodes, isRunning]);


    const isValidConnection = useCallback((connection) => {
        const { source, sourceHandle } = connection;
        const sourceNode = nodes.find((node) => node.id === source);
        if (sourceNode?.type === 'decision' && (sourceHandle === 'true' || sourceHandle === 'false')) {
            const isAlreadyConnected = edges.some((edge) => edge.source === source && edge.sourceHandle === sourceHandle);
            return !isAlreadyConnected;
        }
        if (sourceNode?.type === 'loop' && (sourceHandle === 'loop-body-start' || sourceHandle === 'after')) {
            const isAlreadyConnected = edges.some((edge) => edge.source === source && edge.sourceHandle === sourceHandle);
            return !isAlreadyConnected;
        }
        const targetNode = nodes.find((node) => node.id === connection.target);
        if (targetNode?.type === 'loop' && connection.targetHandle === 'back') {
            const isAlreadyConnected = edges.some((edge) => edge.target === connection.target && edge.targetHandle === connection.targetHandle);
            return !isAlreadyConnected;
        }
        return true;
    }, [nodes, edges]);

    const findVariableInfo = (varName, nodeId) => {
        if (!varName) return null;
        const enclosingFunction = findEnclosingFunctionStart(nodeId, nodes, edges);
        const predecessorNodes = getPredecessorNodes(nodeId, nodes, edges);
        if (globalSymbols[varName]) return { ...globalSymbols[varName], scope: 'global' };
        const localDecl = predecessorNodes.find(p => p.type === 'declaration' && p.data.name === varName);
        if (localDecl) return { type: localDecl.data.type, isArray: localDecl.data.isArray, scope: 'local' };
        if (enclosingFunction) {
            const funcArg = enclosingFunction.data.args.find(arg => arg.name === varName);
            if (funcArg) return { type: funcArg.type, isArray: false, scope: 'argument' };
        }
        return null;
    };
    const findVariableType = (varName, nodeId) => {
        const info = findVariableInfo(varName, nodeId);
        return info ? info.type : null;
    };
    const getSchemaInfo = (varName, varType) => {
        if (varType && schemaNamesAsTypes.includes(varType)) {
            const schemaMap = maps.find(m => m.name === varType);
            if (schemaMap) {
                const schemaDefinition = schemaMap.globalSymbols || {};
                let initialSchemaValues = {};
                if (variableValues[varName] && typeof variableValues[varName] === 'object') {
                    initialSchemaValues = variableValues[varName];
                } else {
                    Object.keys(schemaDefinition).forEach(key => initialSchemaValues[key] = '');
                }
                return { schemaDefinition, initialSchemaValues };
            }
        }
        return { schemaDefinition: null, initialSchemaValues: null };
    };

    const getFunctionsForSchema = useCallback((typeName) => {
        const schemaMap = maps.find(m => m.name === typeName);
        return schemaMap ? schemaMap.functions : {};
    }, [maps]);

    const onNodeDoubleClick = useCallback((event, node) => {
        if (!node) return;
        let variableType = null;
        let schemaDefinition = null;
        let initialSchemaValues = null;
        let editModalProps = {};

        if (node.type === 'assign' && node.data?.varName) {
            const varName = node.data.varName;
            const arrayAccess = parseArrayAccess(varName);
            const targetName = arrayAccess ? arrayAccess.arrayName : varName;
            let rootTargetName = targetName;
            if (targetName.includes('.')) {
                rootTargetName = targetName.split('.')[0];
            }

            variableType = findVariableType(rootTargetName, node.id);

            if (!arrayAccess && !varName.includes('.') && schemaNamesAsTypes.includes(variableType)) {
                const info = getSchemaInfo(rootTargetName, variableType);
                schemaDefinition = info.schemaDefinition;
                initialSchemaValues = info.initialSchemaValues;
            }
        }

        if (node.type === 'function-end') {
            const enclosingFunctionStart = findEnclosingFunctionStart(node.id, nodes, edges);
            if (enclosingFunctionStart) {
                editModalProps = { expectedReturnType: enclosingFunctionStart.data.returnType };
            } else {
                editModalProps = { expectedReturnType: 'void' };
            }
        }

        if (['assign', 'declaration', 'loop', 'decision', 'call', 'output', 'function-end'].includes(node.type)) {
            setNodeForm(node.data || {});
            const nodeSchemaValues = node.data.schemaValues || null;
            setEditModal({ isOpen: true, nodeId: node.id, type: node.type, variableType, schemaDefinition, initialSchemaValues: nodeSchemaValues || initialSchemaValues, ...editModalProps });
        } else if (node.type === 'function-start') {
            const funcId = node.data.functionId;
            if (funcId && functions[funcId]) {
                setFunctionInitialData({ name: functions[funcId].name, args: functions[funcId].args, returnType: functions[funcId].returnType });
                setEditingFunctionId(funcId);
                setFunctionModalOpen(true);
            }
        } else if (node.type === 'start') {
            const current = maps.find(m => m.id === currentMapId);
            setSchemaNameInput(current?.name || '');
            setVarsForm({ name: '', type: 'integer', isArray: false });
            setSchemaModalOpen(true);
        }
    }, [maps, functions, nodes, edges, globalSymbols, schemaNamesAsTypes, variableValues, currentMapId]);

    const addNode = useCallback((type, positionOverride) => {
        const position = positionOverride || { x: 300 + Math.random() * 50, y: 200 + Math.random() * 50 };
        if (type === 'decision') {
            const decisionId = `decision_${Date.now()}`;
            const joinId = `join_${Date.now()}`;
            const decisionNode = { id: decisionId, type: 'decision', position, data: { condition: '' } };
            const joinNode = { id: joinId, type: 'join', position: { x: position.x + (220 / 2) - 12, y: position.y + 220 } };
            const edgeTrue = { id: `${decisionId}-true-${joinId}`, source: decisionId, sourceHandle: 'true', target: joinId, targetHandle: 'in' };
            const edgeFalse = { id: `${decisionId}-false-${joinId}`, source: decisionId, sourceHandle: 'false', target: joinId, targetHandle: 'in' };
            setNodes((nds) => [...nds, decisionNode, joinNode]);
            setEdges((eds) => [...eds, edgeTrue, edgeFalse]);
            return;
        }
        if (type === 'loop') {
            const loopId = `loop_${Date.now()}`;
            const loopEndId = `loop_end_${Date.now()}`;
            const loopNode = { id: loopId, type: 'loop', position, data: { repetitions: 1 } };
            const loopEndNode = {
                id: loopEndId,
                type: 'loop-end',
                position: { x: position.x + 85, y: position.y + 200 }
            };

            const edgeBody = { id: `${loopId}-body-${loopEndId}`, source: loopId, sourceHandle: 'loop-body-start', target: loopEndId, targetHandle: 'in', label: 'Ciało pętli' };
            const edgeReturn = { id: `${loopEndId}-return-${loopId}`, source: loopEndId, sourceHandle: 'return', target: loopId, targetHandle: 'back', animated: true, style: { strokeDasharray: 5 } };

            setNodes((nds) => [...nds, loopNode, loopEndNode]);
            setEdges((eds) => [...eds, edgeBody, edgeReturn]);
            return;
        }
        const id = `${type}_${Date.now()}`;
        const defaults = {
            declaration: { name: '', type: 'integer', isArray: false },
            assign: { varName: '', value: '' },
            call: { functionId: null, functionName: '' },
            output: { message: '' },
            'function-end': { returnValue: '' }
        };
        const data = defaults[type] || { label: 'Węzeł' };
        setNodes((nds) => [...nds, { id, type, data, position }]);
    }, [setNodes, setEdges]);

    const addNodeInBetween = useCallback((nodeType, edge) => {
        if (!edge) return;
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const targetNode = nodes.find((n) => n.id === edge.target);
        if (!sourceNode || !targetNode) return;
        const newNodeX = (sourceNode.position.x + targetNode.position.x) / 2;
        const newNodeY = (sourceNode.position.y + targetNode.position.y) / 2;

        if (nodeType === 'decision') {
            addNode(nodeType, { x: newNodeX, y: newNodeY });
            setEdges((eds) => eds.filter((e) => e.id !== edge.id));
        } else {
            const newNodeId = `${nodeType}_${Date.now()}`;
            const defaults = {
                declaration: { name: '', type: 'integer', isArray: false },
                assign: { varName: '', value: '' },
                loop: { repetitions: 1 },
                call: { functionId: null, functionName: '' },
                output: { message: '' }
            };
            const newNode = { id: newNodeId, type: nodeType, position: { x: newNodeX, y: newNodeY }, data: defaults[nodeType] || { label: 'Nowy Węzeł' } };
            setNodes((nds) => [...nds, newNode]);
            setEdges((eds) => [
                ...eds.filter((e) => e.id !== edge.id),
                { id: `${edge.source}-${newNodeId}`, source: edge.source, sourceHandle: edge.sourceHandle, target: newNodeId },
                { id: `${newNodeId}-${edge.target}`, source: newNodeId, target: edge.target, targetHandle: edge.targetHandle },
            ]);
        }
        setMenu({ visible: false, x: 0, y: 0, edge: null });
    }, [nodes, edges, addNode, setNodes, setEdges, setMenu]);

    const handleEditModalSave = useCallback((schemaValuesFromModal) => {
        const { nodeId, type } = editModal;
        if (!nodeId) return;

        const currentForm = nodeForm;

        const contextMemory = {};
        const predecessorNodes = getPredecessorNodes(nodeId, nodes, edges);
        const enclosingFunction = findEnclosingFunctionStart(nodeId, nodes, edges);

        predecessorNodes.forEach(node => {
            if (node.type === 'declaration') {
                const { name, type, isArray } = node.data;
                if (name) {
                    if (isArray) contextMemory[name] = [];
                    else if (type === 'integer' || type === 'double') contextMemory[name] = 0;
                    else if (type === 'boolean') contextMemory[name] = false;
                    else contextMemory[name] = null;
                }
            }
        });

        if (enclosingFunction && enclosingFunction.data.args) {
            enclosingFunction.data.args.forEach(arg => {
                if (arg.type === 'integer' || arg.type === 'double') contextMemory[arg.name] = 0;
                else if (arg.type === 'boolean') contextMemory[arg.name] = false;
                else contextMemory[arg.name] = null;
            });
        }

        const mockInstance = {};
        Object.entries(globalSymbols).forEach(([key, val]) => {
            if (val.isArray) mockInstance[key] = [];
            else if (val.type === 'integer' || val.type === 'double') mockInstance[key] = 0;
            else if (val.type === 'boolean') mockInstance[key] = false;
            else mockInstance[key] = null;
        });
        contextMemory['__instance__'] = mockInstance;
        Object.assign(contextMemory, variableValues);


        if (type === 'declaration') {
            const key = (currentForm.name || '').trim();
            const nameValidation = isValidIdentifierName(key);
            if (!nameValidation.valid) { showToast(nameValidation.message); return; }
            const enclosingFunction = findEnclosingFunctionStart(nodeId, nodes, edges);
            if (!enclosingFunction && globalSymbols.hasOwnProperty(key)) { showToast(`Nazwa "${key}" jest już używana przez zmienną globalną.`); setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: true } } : n)); return; }
            if (enclosingFunction) {
                const isArgument = enclosingFunction.data.args.some(arg => arg.name === key);
                if (isArgument) { showToast(`Nazwa "${key}" jest już używana przez argument funkcji.`); setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: true } } : n)); return; }
            }
            setSymbols((sym) => ({ ...sym, [key]: { type: currentForm.type || 'integer', isArray: currentForm.isArray || false } }));
            setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: false } } : n));

        } else if (type === 'assign') {
            const trimmedVarName = (currentForm.varName || '').trim();
            if (!trimmedVarName) { handleEditModalCancel(); return; }
            const arrayAccess = parseArrayAccess(trimmedVarName);
            let targetName = trimmedVarName;
            let indexExpression = null;
            if (arrayAccess) { targetName = arrayAccess.arrayName; indexExpression = arrayAccess.indexExpression; }

            const isNestedAccess = targetName.includes('.');
            let rootName = targetName;
            let path = [];
            if (isNestedAccess) { path = targetName.split('.'); rootName = path[0]; }

            if (rootName === 'this') {
                // ok
            } else {
                if (!contextMemory.hasOwnProperty(rootName)) {
                    showToast(`Zmienna "${rootName}" nie została zadeklarowana.`);
                    setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: true } } : n));
                    return;
                }
            }

            const enclosingFunction = findEnclosingFunctionStart(nodeId, nodes, edges);
            let varInfo = null;

            if (rootName !== 'this') {
                if (globalSymbols[rootName]) { varInfo = { ...globalSymbols[rootName], scope: 'global' }; }
                else { const localDecl = predecessorNodes.find(p => p.type === 'declaration' && p.data.name === rootName); if (localDecl) varInfo = { type: localDecl.data.type, isArray: localDecl.data.isArray, scope: 'local' }; }
                if (enclosingFunction && !varInfo) { const funcArg = enclosingFunction.data.args.find(arg => arg.name === rootName); if (funcArg) varInfo = { type: funcArg.type, isArray: false, scope: 'argument' }; }
            }

            const updatedNodeData = { ...currentForm };
            let valueToStore;
            let valueForNodeDisplay = String(currentForm.value ?? '');
            const rawValue = String(currentForm.value ?? '');

            if (arrayAccess) {
                const indexVal = evaluateExpression(indexExpression, {}, contextMemory);
                if (indexVal !== null && (!Number.isInteger(indexVal) || indexVal < 0)) {
                    showToast(`Indeks tablicy musi być nieujemną liczbą całkowitą.`);
                    setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: true } } : n));
                    return;
                }
                valueToStore = evaluateExpression(rawValue, {}, contextMemory);
                const currentArray = Array.isArray(variableValues[targetName]) ? [...variableValues[targetName]] : [];
                updatedNodeData.varName = trimmedVarName;
            }
            else if (isNestedAccess) {
                valueToStore = evaluateExpression(rawValue, {}, contextMemory);
                if (typeof valueToStore === 'string') { valueForNodeDisplay = `"${valueToStore}"`; }
                else {
                    const isStringLiteral = (rawValue.startsWith('"') && rawValue.endsWith('"')) || (rawValue.startsWith("'") && rawValue.endsWith("'"));
                    if (!isStringLiteral && getVariablesFromCondition(rawValue).length > 0) { valueForNodeDisplay = rawValue; }
                    else { valueForNodeDisplay = String(valueToStore); }
                }
            }
            else if (varInfo && varInfo.isArray) {
                if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
                    try {
                        const evaluator = new Function(...Object.keys(contextMemory), `"use strict"; return (${rawValue});`);
                        const result = evaluator(...Object.values(contextMemory));
                        if (!Array.isArray(result)) throw new Error("To nie jest tablica");
                        valueToStore = result; valueForNodeDisplay = JSON.stringify(result);
                    } catch (e) { showToast(`Błąd inicjalizacji tablicy: ${e.message}`); setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: true } } : n)); return; }
                } else {
                    valueToStore = evaluateExpression(rawValue, {}, contextMemory);
                    if (!Array.isArray(valueToStore) && valueToStore !== null) {
                        // Ostrzeżenie
                    }
                    valueForNodeDisplay = rawValue;
                }
                setVariableValues(vals => ({ ...vals, [trimmedVarName]: valueToStore }));
            }
            else if (varInfo && varInfo.type && schemaNamesAsTypes.includes(varInfo.type) && schemaValuesFromModal) {
                const { schemaDefinition } = getSchemaInfo(trimmedVarName, varInfo.type);
                valueToStore = {};

                for (const [key, val] of Object.entries(schemaValuesFromModal)) {
                    const expression = String(val);
                    const fieldDef = schemaDefinition[key];
                    if (expression.trim() !== '' && !expression.startsWith('"') && !expression.startsWith("'")) {
                        const variablesInExpr = getVariablesFromCondition(expression);
                        let firstUndeclared = null;
                        for (const variable of variablesInExpr) {
                            if (!contextMemory.hasOwnProperty(variable)) { firstUndeclared = variable; break; }
                        }
                        if (firstUndeclared) {
                            showToast(`Zmienna "${firstUndeclared}" w polu "${key}" nie została zadeklarowana.`);
                            setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: true } } : n));
                            return;
                        }
                    }
                    const evaluatedVal = evaluateExpression(expression, {}, contextMemory);

                    const jsType = typeof evaluatedVal;
                    let actualType;
                    const isActualArray = Array.isArray(evaluatedVal);

                    if (isActualArray) {
                        actualType = 'array';
                        if (evaluatedVal.length === 0) actualType = fieldDef.type;
                    } else if (jsType === 'number') { actualType = Number.isInteger(evaluatedVal) ? 'integer' : 'double'; }
                    else if (jsType === 'string') { actualType = 'string'; }
                    else if (jsType === 'boolean') { actualType = 'boolean'; }
                    else if (evaluatedVal === null) { actualType = 'null'; }
                    else if (jsType === 'object') {
                        actualType = 'object';
                    }

                    if (fieldDef) {
                        if (fieldDef.isArray !== isActualArray && actualType !== 'null') {
                            showToast(`Błąd typu w polu "${key}": ${fieldDef.isArray ? 'Oczekiwano tablicy' : 'Nie oczekiwano tablicy'}.`);
                            setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: true } } : n));
                            return;
                        }
                    }

                    valueToStore[key] = evaluatedVal;
                }

                valueForNodeDisplay = `new ${varInfo.type}()`;
                updatedNodeData.value = valueForNodeDisplay;
                updatedNodeData.schemaValues = schemaValuesFromModal;

                setVariableValues(vals => ({ ...vals, [trimmedVarName]: valueToStore }));
            } else {
                const expression = valueForNodeDisplay;
                valueToStore = evaluateExpression(expression, {}, contextMemory);
                const jsType = typeof valueToStore;
                let actualType;
                if (jsType === 'number') { actualType = Number.isInteger(valueToStore) ? 'integer' : 'double'; }
                else if (jsType === 'string') { actualType = 'string'; }
                else if (jsType === 'boolean') { actualType = 'boolean'; }
                else if (valueToStore === null) { actualType = 'null'; }

                if (varInfo) {
                    if (varInfo.type === 'double' && actualType === 'integer') { }
                    else if (actualType !== 'null' && varInfo.type !== actualType) {
                        showToast(`Błąd typu: Nie można przypisać ${actualType} do ${varInfo.type}.`);
                        setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: true } } : n));
                        return;
                    }
                }

                if (actualType === 'string') { valueForNodeDisplay = `"${valueToStore}"`; }
                else { valueForNodeDisplay = String(valueToStore); }
                setVariableValues(vals => ({ ...vals, [trimmedVarName]: valueToStore }));
            }

            setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...updatedNodeData, value: valueForNodeDisplay, error: false } } : n));

        } else if (type === 'loop') {
            const repetitionsInput = currentForm.repetitions;
            const repString = String(repetitionsInput);
            if (!repString.trim()) { showToast('Liczba powtórzeń nie może być pusta.'); return; }

            const evaluatedRepetitions = evaluateExpression(repString, {}, contextMemory);
            setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, repetitions: repString, error: false } } : n));

        } else if (type === 'decision') {
            const condition = currentForm.condition || '';
            const evaluationResult = evaluateCondition(condition, {}, contextMemory);
            setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, evaluationResult, error: false } } : n));

        } else if (type === 'call') {
            let selectedFunction = functions[currentForm.functionId];
            if (!selectedFunction && currentForm.targetObject) {
                selectedFunction = allFunctions[currentForm.functionId];
            }
            if (!selectedFunction) {
                selectedFunction = allFunctions[currentForm.functionId];
            }

            const funcName = selectedFunction ? selectedFunction.name : (currentForm.functionName || (allFunctions[currentForm.functionId]?.name) || 'Unknown');

            setNodes(nds => nds.map(n => n.id === nodeId ? {
                ...n,
                data: {
                    ...n.data,
                    functionId: currentForm.functionId,
                    functionName: funcName,
                    argValues: currentForm.argValues,
                    targetObject: currentForm.targetObject
                }
            } : n));

        } else if (type === 'output') {
            const messageExpression = currentForm.message || '';
            setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, message: messageExpression } } : n));
        } else if (type === 'function-end') {
            const returnValueExpression = currentForm.returnValue || '';

            if (editModal.expectedReturnType === 'void') {
                if (returnValueExpression.trim() !== '') {
                    showToast('Funkcja typu void nie powinna zwracać wartości.');
                    setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: true } } : n)); return;
                }
            } else {
                if (returnValueExpression.trim() === '') {
                    showToast('Funkcja musi zwracać wartość.');
                    setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: true } } : n)); return;
                }

                const calculatedValue = evaluateExpression(returnValueExpression, {}, contextMemory);
                const jsType = typeof calculatedValue;
                let actualType;
                if (jsType === 'number') { actualType = Number.isInteger(calculatedValue) ? 'integer' : 'double'; }
                else if (jsType === 'string') { actualType = 'string'; }
                else if (jsType === 'boolean') { actualType = 'boolean'; }
                else if (calculatedValue === null) { actualType = 'null'; }

                if (editModal.expectedReturnType === 'double' && actualType === 'integer') {}
                else if (actualType !== 'null' && editModal.expectedReturnType !== actualType) {
                    showToast(`Błąd typu: Funkcja powinna zwracać ${editModal.expectedReturnType}, a zwraca ${actualType}.`);
                    setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: true } } : n)); return;
                }
            }
            setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...currentForm, error: false } } : n));
        }
        handleEditModalCancel();
    }, [editModal, nodeForm, nodes, edges, globalSymbols, symbols, variableValues, functions, schemaNamesAsTypes, setNodes, setSymbols, setVariableValues, showToast, handleEditModalCancel, findVariableType, allFunctions, getSchemaInfo]);

    const handleSaveFunction = useCallback(({ name, args, returnType }) => {
        const nameValidation = isValidIdentifierName(name);
        if (!nameValidation.valid) { showToast(`Nazwa funkcji: ${nameValidation.message}`); return; }
        for (const arg of args) {
            const argValidation = isValidIdentifierName(arg.name);
            if (!argValidation.valid) { showToast(`Argument "${arg.name}": ${argValidation.message}`); return; }
        }
        const functionId = `func_${Date.now()}`;
        const maxX = nodes.reduce((max, node) => Math.max(max, (node.position?.x || 0) + (node.width || 200)), 0);
        const startX = maxX + 200;
        const startNodeId = `func_start_${functionId}`;
        const endNodeId = `func_end_${functionId}`;
        const startNode = { id: startNodeId, type: 'function-start', position: { x: startX, y: 100 }, data: { name, args, functionId, returnType } };
        const endNode = { id: endNodeId, type: 'function-end', position: { x: startX + 85, y: 300 }, data: { functionId } };
        const initialEdge = { id: `e_${startNodeId}-${endNodeId}`, source: startNodeId, target: endNodeId, sourceHandle: 'out', targetHandle: 'in' };
        setNodes(nds => [...nds, startNode, endNode]);
        setEdges(eds => [...eds, initialEdge]);
        setFunctions(fns => ({ ...fns, [functionId]: { id: functionId, name, args, returnType } }));
        handleCloseFunctionModal();
    }, [nodes, setNodes, setEdges, setFunctions, handleCloseFunctionModal, showToast]);

    const handleUpdateFunction = useCallback((funcId, { name, args, returnType }) => {
        const nameValidation = isValidIdentifierName(name);
        if (!nameValidation.valid) { showToast(`Nazwa funkcji: ${nameValidation.message}`); return; }
        for (const arg of args) {
            const argValidation = isValidIdentifierName(arg.name);
            if (!argValidation.valid) { showToast(`Argument "${arg.name}": ${argValidation.message}`); return; }
        }
        setFunctions(fns => ({ ...fns, [funcId]: { ...fns[funcId], name, args, returnType } }));
        setNodes(nds => nds.map(n => {
            if (n.type === 'function-start' && n.data.functionId === funcId) { return { ...n, data: { ...n.data, name, args, returnType } }; }
            if (n.type === 'call' && n.data.functionId === funcId) { return { ...n, data: { ...n.data, functionName: name } }; }
            return n;
        }));
        handleCloseFunctionModal();
    }, [setFunctions, setNodes, handleCloseFunctionModal, showToast]);

    const handleSchemaSave = useCallback(() => {
        const schemaNameValidation = isValidSchemaName(schemaNameInput || '');
        if (schemaNameInput && !schemaNameValidation.valid) { showToast(`Nazwa schematu: ${schemaNameValidation.message}`); return; }
        const trimmedName = (schemaNameInput || '').trim();
        if (trimmedName) {
            const isNameTaken = maps.some(m => m.name === trimmedName && m.id !== currentMapId);
            if (isNameTaken) { showToast(`Schemat o nazwie "${trimmedName}" już istnieje.`); return; }
            setMaps(ms => ms.map(m => m.id === currentMapId ? { ...m, name: trimmedName } : m));
            setNodes((nds) => nds.map(n => n.id === 'start' ? { ...n, data: { ...n.data, label: trimmedName } } : n));
        }
        const key = (varsForm.name || '').trim();
        if (key) {
            const globalVarValidation = isValidSchemaName(key);
            if (!globalVarValidation.valid) { showToast(`Zmienna globalna "${key}": ${globalVarValidation.message}`); return; }
            if (symbols.hasOwnProperty(key)) { showToast(`Nazwa "${key}" jest już używana przez zmienną lokalną.`); return; }
            setGlobalSymbols((sym) => ({ ...sym, [key]: { type: varsForm.type || 'integer', isArray: varsForm.isArray || false } }));
            setVarsForm({ name: '', type: 'integer', isArray: false });
        } else if (!trimmedName && !key) { handleSchemaCancel(); }
        else if (!key && trimmedName) { handleSchemaCancel(); }
    }, [schemaNameInput, varsForm, maps, currentMapId, symbols, setNodes, setGlobalSymbols, setVarsForm, showToast, handleSchemaCancel, setMaps]);


    const handleGenerateJson = useCallback(() => {
        const flowData = { nodes, edges, symbols, globalSymbols, variableValues, functions };
        setGeneratedJson(JSON.stringify(flowData, null, 2));
        setJsonModalOpen(true);
    }, [nodes, edges, symbols, globalSymbols, variableValues, functions, setGeneratedJson, setJsonModalOpen]);

    const getModalTitle = useCallback(() => {
        switch (editModal.type) {
            case 'declaration': return 'Ustawienia Deklaracji';
            case 'assign': return 'Ustawienia Przypisania';
            case 'loop': return 'Ustawienia Pętli';
            case 'decision': return 'Ustawienia Warunku';
            case 'call': return 'Wybierz Funkcję do Wywołania';
            case 'output': return 'Ustawienia Wypisywania';
            case 'function-end': return 'Wartość Zwracana';
            default: return 'Edycja';
        }
    }, [editModal.type]);

    const handleSwitchMap = useCallback((id) => {
        switchMapInternal(id);
    }, [switchMapInternal]);

    const handleExportToJava = async () => {
        const currentMapData = {
            nodes, edges, symbols, variableValues,
            globalSymbols, functions
        };
        const updatedMaps = maps.map(m => m.id === currentMapId ? { ...m, ...currentMapData } : m);

        const payload = {
            maps: updatedMaps,
            currentMapId: currentMapId,
            globalSymbols: globalSymbols,
            functions: functions
        };

        try {
            const response = await fetch('http://localhost:8080/api/generate-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = "project_code.zip";
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
                alert("Kod wygenerowany i pobrany!");
            } else {
                const errorText = await response.text();
                alert(`Błąd backendu: ${errorText}`);
            }
        } catch (error) {
            console.error("Błąd połączenia:", error);
            alert("Nie udało się połączyć z backendem (localhost:8080). Sprawdź czy serwer działa.");
        }
    };

    return (
        <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }} >
            <div style={{ width: '100%', height: 'calc(100vh - 180px)' }}>
                <ReactFlow {...{ nodes, edges, onNodesChange, onEdgesChange, nodeTypes, onNodeDoubleClick, fitView: true, onEdgeClick, onConnect, onPaneClick, isValidConnection }} >
                    <Background /> <MiniMap /> <Controls />
                </ReactFlow>
            </div>

            {menu.visible && (
                <div style={{ position: 'absolute', top: menu.y, left: menu.x, zIndex: 1000, background: 'white', border: '1px solid #e5e7eb', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', borderRadius: 12, padding: 8, display: 'flex', flexDirection: 'column', gap: 4, }} >
                    <button onClick={() => addNodeInBetween('declaration', menu.edge)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#f9fafb', cursor: 'pointer', textAlign: 'left' }}>+ Deklaracja</button>
                    <button onClick={() => addNodeInBetween('assign', menu.edge)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#eef2ff', cursor: 'pointer', textAlign: 'left' }}>+ Przypisanie</button>
                    <button onClick={() => addNodeInBetween('decision', menu.edge)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#faf5ff', cursor: 'pointer', textAlign: 'left' }}>+ Decyzja</button>
                    <button onClick={() => addNodeInBetween('loop', menu.edge)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#ecfeff', cursor: 'pointer', textAlign: 'left' }}>+ Pętla</button>
                    <button onClick={() => addNodeInBetween('call', menu.edge)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#e5e7eb', cursor: 'pointer', textAlign: 'left' }}>+ Wywołaj Funkcję</button>
                    <button onClick={() => addNodeInBetween('output', menu.edge)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fff7ed', cursor: 'pointer', textAlign: 'left' }}>+ Wypisz</button>
                </div>
            )}

            <div style={{ position: 'absolute', top: 16, left: 16, background: 'rgba(255,255,255,0.9)', border: '1px solid #e5e7eb', borderRadius: 12, padding: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.08)', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <select value={currentMapId} onChange={(e) => handleSwitchMap(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fff' }}>
                    {maps.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <button onClick={createNewMap} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fef3c7', cursor: 'pointer' }}>+ Nowy schemat</button>
                <button onClick={() => addNode('declaration')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#f9fafb', cursor: 'pointer' }}>+ Deklaracja</button>
                <button onClick={() => addNode('assign')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#eef2ff', cursor: 'pointer' }}>+ Przypisanie</button>
                <button onClick={() => addNode('decision')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#faf5ff', cursor: 'pointer' }}>+ Decyzja</button>
                <button onClick={() => addNode('loop')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#ecfeff', cursor: 'pointer' }}>+ Pętla</button>
                <button onClick={() => addNode('call')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#e5e7eb', cursor: 'pointer' }}>+ Wywołaj Funkcję</button>
                <button onClick={() => addNode('output')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fff7ed', cursor: 'pointer' }}>+ Wypisz</button>
                <button onClick={() => setFunctionModalOpen(true)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#e0e7ff', color: '#3730a3', fontWeight: 600, cursor: 'pointer' }}>+ Nowa Funkcja</button>
                <button onClick={handleGenerateJson} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #d1d5db', background: '#dcfce7', color: '#166534', fontWeight: 600, cursor: 'pointer' }}>Generuj JSON</button>
                {/* NOWOŚĆ: Przycisk Uruchom */}
                <button
                    onClick={() => isRunning ? stopExecution() : run(nodes.find(n => n.type === 'start')?.id)}
                    style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        border: '1px solid #10b981',
                        background: isRunning ? '#fee2e2' : '#dcfce7',
                        color: isRunning ? '#991b1b' : '#166534',
                        fontWeight: 600,
                        cursor: 'pointer',
                        marginLeft: 10
                    }}
                >
                    {isRunning ? '⏹️ Stop' : '▶️ Uruchom'}
                </button>
                <button onClick={handleExportToJava} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #f97316', background: '#fff7ed', color: '#9a3412', fontWeight: 600, cursor: 'pointer' }}>Eksportuj Java</button>
            </div>

            <SchemaSettingsModal
                open={schemaModalOpen}
                onCancel={handleSchemaCancel}
                onSave={handleSchemaSave}
                schemaName={schemaNameInput}
                setSchemaName={setSchemaNameInput}
                symbols={globalSymbols}
                form={varsForm}
                setForm={setVarsForm}
                onRemoveSymbol={handleRemoveGlobalSymbol}
                isValidName={isValidSchemaName}
                schemaNames={schemaNamesAsTypes}
                basicTypes={basicTypes}
            />
            <FunctionDefinitionModal
                open={functionModalOpen}
                onCancel={handleCloseFunctionModal}
                onSave={handleSaveFunction}
                onUpdate={handleUpdateFunction}
                isEditing={!!editingFunctionId}
                initialData={functionInitialData}
                editingFunctionId={editingFunctionId}
                isValidName={isValidIdentifierName}
                schemaNames={schemaNamesAsTypes}
                basicTypes={basicTypes}
            />

            <EditNodeModal
                open={editModal.isOpen}
                title={getModalTitle()}
                onCancel={handleEditModalCancel}
                onSave={handleEditModalSave}
                nodeId={editModal.nodeId}
                nodeType={editModal.type}
                variableType={editModal.variableType}
                schemaDefinition={editModal.schemaDefinition}
                initialNodeData={nodeForm}
                initialSchemaValues={editModal.initialSchemaValues}
                setNodeForm={setNodeForm}
                basicTypes={basicTypes}
                schemaNames={schemaNamesAsTypes}
                functions={functions}
                findVariableType={findVariableType}
                getSchemaInfo={getSchemaInfo}
                editModal={editModal}
                setEditModal={setEditModal}
                expectedReturnType={editModal.expectedReturnType}
                getFunctionsForSchema={getFunctionsForSchema}
            />

            <JsonDisplayModal open={jsonModalOpen} title="Wygenerowany JSON" jsonData={generatedJson} onClose={() => setJsonModalOpen(false)} />
            <Console logs={logs} onClear={() => setLogs([])} />

            {toastMsg && ( <div style={{ position: 'absolute', left: '50%', bottom: 200, transform: 'translateX(-50%)', background: '#111827', color: '#fff', padding: '10px 14px', borderRadius: 12, boxShadow: '0 10px 30px rgba(0,0,0,0.25)', zIndex: 102, maxWidth: 480, textAlign: 'center' }}>{toastMsg}</div> )}
        </div>
    );
}