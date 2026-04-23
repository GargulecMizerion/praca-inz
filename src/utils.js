// --- BIBLIOTEKA STANDARDOWA ---
const STANDARD_LIBRARY = {
    sqrt: Math.sqrt,
    pow: Math.pow,
    abs: Math.abs,
    floor: Math.floor,
    ceil: Math.ceil,
    round: Math.round,
    random: Math.random,
    min: Math.min,
    max: Math.max,
    toInt: (v) => parseInt(v, 10),
    toDouble: (v) => parseFloat(v),
    toString: (v) => String(v),
    not: (v) => !v,
};

// --- Funkcje pomocnicze do analizy grafu ---

export const findPredecessorsRecursive = (nodeId, edges, visited, predecessors) => {
    const incomingEdges = edges.filter(edge => edge.target === nodeId);
    for (const edge of incomingEdges) {
        const sourceId = edge.source;
        if (!visited.has(sourceId)) {
            visited.add(sourceId);
            predecessors.add(sourceId);
            findPredecessorsRecursive(sourceId, edges, visited, predecessors);
        }
    }
};

export const getPredecessorNodes = (startNodeId, allNodes, allEdges) => {
    const predecessors = new Set();
    const visited = new Set([startNodeId]);
    findPredecessorsRecursive(startNodeId, allEdges, visited, predecessors);
    return allNodes.filter(node => predecessors.has(node.id));
};

export const getVariablesFromCondition = (condition) => {
    if (!condition) return [];
    const cleanCondition = condition.replace(/'[^']*'|"[^"]*"/g, '');

    const regex = /[a-zA-Z_][a-zA-Z0-9_]*/g;
    const variables = new Set();
    const stdLibKeys = new Set(Object.keys(STANDARD_LIBRARY));
    const keywords = new Set(['true', 'false', 'null', 'undefined', 'new', 'this', ...stdLibKeys]);

    let match;
    while ((match = regex.exec(cleanCondition)) !== null) {
        const varName = match[0];
        const index = match.index;

        let isProperty = false;
        for (let i = index - 1; i >= 0; i--) {
            const char = cleanCondition[i];
            if (char === ' ') continue;
            if (char === '.') {
                isProperty = true;
            }
            break;
        }

        if (!isProperty && !keywords.has(varName) && isNaN(varName)) {
            variables.add(varName);
        }
    }

    return [...variables];
};

export const findEnclosingFunctionStart = (nodeId, allNodes, allEdges) => {
    const queue = [nodeId];
    const visited = new Set([nodeId]);

    while (queue.length > 0) {
        const currentId = queue.shift();
        const currentNode = allNodes.find(n => n.id === currentId);

        if (currentNode && currentNode.type === 'function-start') {
            return currentNode;
        }
        if (currentNode && currentNode.type === 'start') {
            return null;
        }

        const incomingEdges = allEdges.filter(edge => edge.target === currentId);
        for (const edge of incomingEdges) {
            if (!visited.has(edge.source)) {
                visited.add(edge.source);
                queue.push(edge.source);
            }
        }
    }
    return null;
};

export const isValidIdentifierName = (name) => {
    if (!name || name.trim() === '') return { valid: false, message: 'Nazwa nie może być pusta.' };
    if (/^\d/.test(name)) return { valid: false, message: 'Nazwa nie może zaczynać się od cyfry.' };
    if (/\s/.test(name)) return { valid: false, message: 'Nazwa nie może zawierać spacji.' };
    if (/^[A-Z]/.test(name)) return { valid: false, message: 'Nazwa zmiennej/funkcji/pola nie może zaczynać się wielką literą.' };
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) return { valid: false, message: 'Nazwa zawiera niedozwolone znaki.' };
    return { valid: true };
};

export const isValidSchemaName = (name) => {
    if (!name || name.trim() === '') return { valid: false, message: 'Nazwa schematu nie może być pusta.' };
    if (/^\d/.test(name)) return { valid: false, message: 'Nazwa schematu nie może zaczynać się od cyfry.' };
    if (/\s/.test(name)) return { valid: false, message: 'Nazwa schematu nie może zawierać spacji.' };
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) return { valid: false, message: 'Nazwa schematu zawiera niedozwolone znaki.' };
    return { valid: true };
};

// --- Ewaluacja ---

// Zamienia 'this' na '__instance__'
const prepareExpression = (expr) => {
    if (!expr) return '';
    return expr.replace(/\bthis\b/g, '__instance__');
};

export const evaluateCondition = (condition, globalValues = {}, localValues = {}) => {
    if (!condition || condition.trim() === '') return undefined;

    const processedCondition = prepareExpression(condition);

    const evaluationContext = { ...STANDARD_LIBRARY, ...globalValues, ...localValues };
    const argNames = Object.keys(evaluationContext);
    const argValues = Object.values(evaluationContext);

    try {
        const evaluator = new Function(...argNames, `"use strict"; return (${processedCondition});`);
        const result = evaluator(...argValues);
        return !!result;
    } catch (error) {
        return `Błąd`;
    }
};

export const evaluateExpression = (expression, globalValues = {}, localValues = {}) => {
    if (typeof expression === 'string') {
        if ((expression.startsWith('"') && expression.endsWith('"')) ||
            (expression.startsWith("'") && expression.endsWith("'"))) {
            return expression.substring(1, expression.length - 1);
        }
    }

    if (expression === null || expression === undefined || String(expression).trim() === '') return null;

    const processedExpression = prepareExpression(String(expression));

    const evaluationContext = { ...STANDARD_LIBRARY, ...globalValues, ...localValues };
    const argNames = Object.keys(evaluationContext);
    const argValues = Object.values(evaluationContext);

    try {
        const evaluator = new Function(...argNames, `"use strict"; return (${processedExpression});`);
        const result = evaluator(...argValues);
        return result;
    } catch (error) {
        return null;
    }
};

export const parseArrayAccess = (expression) => {
    // POPRAWKA: Dodano kropkę (.) do dozwolonych znaków w nazwie tablicy,
    // aby obsługiwać konstrukcje typu this.cars[0]
    const match = expression.match(/^([a-zA-Z_0-9.]+)\[(.+)\]$/);
    if (match) {
        return {
            arrayName: match[1],
            indexExpression: match[2]
        };
    }
    return null;
};