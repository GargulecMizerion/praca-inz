import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

function EditNodeModal({
                           open, title, onCancel, onSave,
                           nodeId, nodeType, initialNodeData, setNodeForm,
                           variableType, schemaDefinition,
                           initialSchemaValues,
                           basicTypes = [], schemaNames = [], functions = {},
                           // Props do dynamicznej aktualizacji typu zmiennej
                           findVariableType,
                           getSchemaInfo,
                           getFunctionsForSchema, // NOWY PROP
                           editModal,
                           setEditModal,
                           expectedReturnType // Dla function-end
                       }) {
    // Używamy stanu z App.jsx (initialNodeData) do kontrolowania pól
    // Wewnętrzny stan 'schemaFormValues' jest potrzebny tylko dla dynamicznego formularza konstruktora
    const [schemaFormValues, setSchemaFormValues] = useState({});

    // Efekt do inicjalizacji/resetowania formularza konstruktora
    useEffect(() => {
        if (open && nodeType === 'assign' && variableType && schemaNames.includes(variableType) && schemaDefinition) {
            // Logika inicjalizacji formularza konstruktora
            const initialValues = {};
            Object.keys(schemaDefinition).forEach(key => {
                initialValues[key] = initialSchemaValues?.[key] ?? '';
            });
            setSchemaFormValues(initialValues);
        } else {
            setSchemaFormValues({}); // Wyczyść dla innych przypadków
        }
    }, [open, nodeType, variableType, schemaDefinition, initialSchemaValues, schemaNames]);

    // Handler dla pól formularza konstruktora
    const handleSchemaInputChange = (fieldName, value) => {
        setSchemaFormValues(prev => ({ ...prev, [fieldName]: value }));
    };

    // Handler dla głównego przycisku Zapisz
    const handleSaveClick = () => {
        // Jeśli edytujemy przypisanie typu schematu, przekaż wartości z formularza konstruktora
        if (nodeType === 'assign' && variableType && schemaNames.includes(variableType)) {
            // Przekaż zaktualizowane wartości formularza schematu bezpośrednio do funkcji zapisu
            onSave(schemaFormValues);
        } else {
            onSave(); // Dla innych typów wywołaj zapis bez dodatkowych danych
        }
    };

    // Handler do dynamicznego sprawdzania typu przy zmianie 'varName' w AssignNode
    const handleVarNameChange = (e) => {
        const rawName = e.target.value;
        // Trimujemy nazwę do wyszukiwania typu, ale w formularzu zostawiamy jak jest (dla UX)
        const searchName = rawName.trim();

        // Resetuj 'value' przy zmianie zmiennej
        setNodeForm(f => ({ ...f, varName: rawName, value: '' }));

        // Sprawdź typ nowej zmiennej (jeśli funkcja została przekazana)
        if (findVariableType) {
            const newVarType = findVariableType(searchName, nodeId);

            if (newVarType && schemaNames.includes(newVarType)) {
                const { schemaDefinition, initialSchemaValues } = getSchemaInfo(searchName, newVarType);
                setEditModal({
                    ...editModal,
                    variableType: newVarType,
                    schemaDefinition: schemaDefinition,
                    initialSchemaValues: initialSchemaValues
                });
            } else {
                setEditModal({
                    ...editModal,
                    variableType: newVarType, // może być null lub typ prosty
                    schemaDefinition: null,
                    initialSchemaValues: null
                });
            }
        }
    };

    // Obsługa zmiany wartości argumentu funkcji (dla CallNode)
    const handleCallArgChange = (argName, value) => {
        setNodeForm(prev => ({
            ...prev,
            argValues: {
                ...(prev.argValues || {}),
                [argName]: value
            }
        }));
    };

    // NOWOŚĆ: Logika filtrowania funkcji w zależności od obiektu docelowego
    let availableFunctions = functions; // Domyślnie funkcje z bieżącego schematu/globalne
    const targetObject = initialNodeData.targetObject;

    if (targetObject && targetObject.trim() !== '') {
        if (findVariableType && getFunctionsForSchema) {
            // 1. Sprawdź typ zmiennej wpisanej w polu (np. "p1")
            const type = findVariableType(targetObject.trim(), nodeId);

            // 2. Jeśli typ to nazwa schematu (np. "Person"), pobierz jego funkcje
            if (type && schemaNames.includes(type)) {
                const schemaFuncs = getFunctionsForSchema(type);
                if (schemaFuncs) {
                    availableFunctions = schemaFuncs;
                }
            }
        }
    }

    if (!open) return null;

    const isSchemaTypeAssignment = nodeType === 'assign' && variableType && schemaNames.includes(variableType);

    // Pobierz definicję wybranej funkcji dla węzła Call z listy availableFunctions
    const selectedFunctionId = initialNodeData.functionId;
    const selectedFunctionDef = selectedFunctionId ? availableFunctions[selectedFunctionId] : null;

    return createPortal(
        <>
            <div onClick={onCancel} style={{ position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.45)', zIndex: 100 }} />
            <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 101, width: '90%', maxWidth: 420, background: 'white', borderRadius: 12, boxShadow: '0 10px 30px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column', maxHeight: '85vh' }}>
                {/* Nagłówek */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>{title}</h3>
                    <button onClick={onCancel} style={{ border: 'none', background: 'transparent', fontSize: 20, cursor: 'pointer', color: '#6b7280' }}>×</button>
                </div>

                {/* Zawartość (formularz) */}
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>

                    {/* --- OUTPUT NODE --- */}
                    {nodeType === 'output' && (
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <span style={{ fontSize: 12, color: '#6b7280' }}>Tekst lub Wyrażenie do wypisania</span>
                            <input
                                type="text"
                                value={initialNodeData.message || ''}
                                onChange={(e) => setNodeForm(f => ({ ...f, message: e.target.value }))}
                                placeholder='np. "Witaj Świecie", wynik, sqrt(x)'
                                style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}
                            />
                            <span style={{ fontSize: 11, color: '#9ca3af' }}>Użyj cudzysłowów dla tekstu, np. "Tekst". Bez nich to nazwa zmiennej.</span>
                        </label>
                    )}

                    {/* --- FUNCTION END NODE --- */}
                    {nodeType === 'function-end' && (
                        <>
                            <div style={{ marginBottom: 8, fontSize: 13, color: '#374151' }}>
                                Oczekiwany typ zwrotny: <strong>{expectedReturnType || 'nieznany'}</strong>
                            </div>
                            {expectedReturnType !== 'void' ? (
                                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                    <span style={{ fontSize: 12, color: '#6b7280' }}>Wartość lub wyrażenie zwracane</span>
                                    <input
                                        type="text"
                                        value={initialNodeData.returnValue || ''}
                                        onChange={(e) => setNodeForm(f => ({ ...f, returnValue: e.target.value }))}
                                        placeholder="np. wynik, x + y, 5"
                                        style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}
                                    />
                                </label>
                            ) : (
                                <div style={{ fontSize: 12, color: '#6b7280', fontStyle: 'italic' }}>
                                    Ta funkcja jest typu 'void' i nie powinna zwracać wartości.
                                </div>
                            )}
                        </>
                    )}

                    {/* --- CALL NODE --- */}
                    {nodeType === 'call' && (
                        <>
                            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <span style={{ fontSize: 12, color: '#6b7280' }}>Wywołaj na obiekcie (opcjonalne)</span>
                                <input
                                    type="text"
                                    value={initialNodeData.targetObject || ''}
                                    // Przy zmianie obiektu resetujemy wybraną funkcję, bo lista dostępnych funkcji się zmieni
                                    onChange={(e) => setNodeForm(f => ({ ...f, targetObject: e.target.value, functionId: '', argValues: {} }))}
                                    placeholder='np. p (dla p.welcome())'
                                    style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}
                                />
                            </label>

                            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <span style={{ fontSize: 12, color: '#6b7280' }}>Funkcja do wywołania</span>
                                <select
                                    value={initialNodeData.functionId || ''}
                                    onChange={(e) => setNodeForm(f => ({ ...f, functionId: e.target.value, argValues: {} }))}
                                    style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}
                                >
                                    <option value="" disabled>-- Wybierz funkcję --</option>
                                    {Object.values(availableFunctions).map(func => (<option key={func.id} value={func.id}>{func.name}</option>))}
                                </select>
                                {Object.keys(availableFunctions).length === 0 && initialNodeData.targetObject && (
                                    <span style={{ fontSize: 11, color: '#ef4444' }}>Brak dostępnych funkcji dla tego obiektu.</span>
                                )}
                            </label>

                            {/* Dynamiczne pola argumentów */}
                            {selectedFunctionDef && selectedFunctionDef.args && selectedFunctionDef.args.length > 0 && (
                                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 10 }}>
                                    <span style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 8 }}>Argumenty:</span>
                                    {selectedFunctionDef.args.map(arg => (
                                        <label key={arg.name} style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 }}>
                                            <span style={{ fontSize: 11, color: '#6b7280' }}>{arg.name} ({arg.type})</span>
                                            <input
                                                type="text"
                                                value={initialNodeData.argValues?.[arg.name] || ''}
                                                onChange={(e) => handleCallArgChange(arg.name, e.target.value)}
                                                placeholder={`Wartość dla ${arg.name}`}
                                                style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #d1d5db' }}
                                            />
                                        </label>
                                    ))}
                                </div>
                            )}
                        </>
                    )}

                    {/* --- DECISION NODE --- */}
                    {nodeType === 'decision' && (
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <span style={{ fontSize: 12, color: '#6b7280' }}>Warunek</span>
                            <input type="text" value={initialNodeData.condition || ''} onChange={(e) => setNodeForm(f => ({ ...f, condition: e.target.value }))} placeholder="np. wiek >= 18" style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}/>
                        </label>
                    )}

                    {/* --- LOOP NODE --- */}
                    {nodeType === 'loop' && (
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <span style={{ fontSize: 12, color: '#6b7280' }}>Liczba powtórzeń</span>
                            <input
                                type="text"
                                value={initialNodeData.repetitions || ''}
                                onChange={(e) => setNodeForm(f => ({ ...f, repetitions: e.target.value }))}
                                placeholder="np. 10 lub tablica.length"
                                style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}
                            />
                        </label>
                    )}

                    {/* --- DECLARATION NODE --- */}
                    {nodeType === 'declaration' && (
                        <>
                            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <span style={{ fontSize: 12, color: '#6b7280' }}>Nazwa zmiennej</span>
                                <input type="text" value={initialNodeData.name || ''} onChange={(e) => setNodeForm(f => ({ ...f, name: e.target.value }))} placeholder="np. licznik" style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}/>
                            </label>
                            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <span style={{ fontSize: 12, color: '#6b7280' }}>Typ</span>
                                <select value={initialNodeData.type || 'integer'} onChange={(e) => setNodeForm(f => ({ ...f, type: e.target.value }))} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}>
                                    <optgroup label="Podstawowe"> {basicTypes.map(type => <option key={type} value={type}>{type}</option>)} </optgroup>
                                    {schemaNames.length > 0 && (<optgroup label="Schematy"> {schemaNames.map(name => <option key={name} value={name}>{name}</option>)} </optgroup>)}
                                </select>
                            </label>
                            <label style={{ flexDirection: 'row', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                                <input type="checkbox" checked={initialNodeData.isArray || false} onChange={(e) => setNodeForm(f => ({ ...f, isArray: e.target.checked }))} />
                                <span>Czy tablica?</span>
                            </label>
                        </>
                    )}

                    {/* --- ASSIGN NODE --- */}
                    {nodeType === 'assign' && (
                        <>
                            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <span style={{ fontSize: 12, color: '#6b7280' }}>Nazwa zmiennej</span>
                                <input type="text" value={initialNodeData.varName || ''} onChange={handleVarNameChange} placeholder="np. licznik lub tab[0]" style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}/>
                            </label>

                            {isSchemaTypeAssignment && schemaDefinition ? (
                                // Widok KONSTRUKTORA
                                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 10, marginTop: 5, maxHeight: '30vh', overflowY: 'auto' }}>
                                    <span style={{ fontSize: 13, color: '#374151', fontWeight: 600, display: 'block', marginBottom: 8 }}>Inicjalizuj "{variableType}":</span>
                                    {Object.entries(schemaDefinition).map(([fieldName, fieldDef]) => (
                                        <label key={fieldName} style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 }}>
                                            <span style={{ fontSize: 11, color: '#6b7280' }}>{fieldName} ({fieldDef.type}{fieldDef.isArray ? '[]' : ''})</span>
                                            <input
                                                type={fieldDef.type === 'integer' || fieldDef.type === 'double' ? 'number' : 'text'}
                                                value={schemaFormValues[fieldName] || ''}
                                                onChange={(e) => handleSchemaInputChange(fieldName, e.target.value)}
                                                placeholder={`Wartość dla ${fieldName}`}
                                                style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #d1d5db' }}
                                            />
                                            {fieldDef.type === 'boolean' && (
                                                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={schemaFormValues[fieldName] === true || schemaFormValues[fieldName] === 'true'}
                                                        onChange={(e) => handleSchemaInputChange(fieldName, e.target.checked)}
                                                    />
                                                    <span style={{ fontSize: 11 }}>Prawda?</span>
                                                </label>
                                            )}
                                        </label>
                                    ))}
                                </div>
                            ) : (
                                // Widok STANDARDOWY
                                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                    <span style={{ fontSize: 12, color: '#6b7280' }}>Wartość lub Wyrażenie</span>
                                    <input type="text" value={initialNodeData.value || ''} onChange={(e) => setNodeForm(f => ({ ...f, value: e.target.value }))} placeholder="np. 10 lub zmiennaA + zmiennaB" style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}/>
                                </label>
                            )}
                        </>
                    )}
                </div>

                {/* Stopka z przyciskami */}
                <div style={{ padding: '12px 16px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button onClick={onCancel} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>Anuluj</button>
                    <button onClick={handleSaveClick} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #2563eb', background: '#2563eb', color: '#fff', cursor: 'pointer' }}>Zapisz</button>
                </div>
            </div>
        </>,
        document.body
    );
}

export default EditNodeModal;