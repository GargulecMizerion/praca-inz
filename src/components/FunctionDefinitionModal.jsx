import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

// ZMIANA: Dodano props schemaNames i basicTypes
function FunctionDefinitionModal({ open, onCancel, onSave, onUpdate, isEditing, initialData, editingFunctionId, isValidName, schemaNames = [], basicTypes = [] }) {
    const [name, setName] = useState('');
    const [args, setArgs] = useState([]);
    const [argName, setArgName] = useState('');
    const [argType, setArgType] = useState('integer');
    // NOWOŚĆ: Stan dla typu zwracanego
    const [returnType, setReturnType] = useState('void');

    useEffect(() => {
        if (isEditing && initialData) {
            setName(initialData.name || '');
            setArgs(initialData.args || []);
            setReturnType(initialData.returnType || 'void'); // Wczytaj typ zwracany
        } else {
            // Resetuj, jeśli otwieramy do tworzenia nowej
            setName('');
            setArgs([]);
            setReturnType('void'); // Domyślny typ zwracany
        }
    }, [isEditing, initialData, open]);


    const handleAddArgument = () => {
        const trimmedArgName = argName.trim();
        if (trimmedArgName) {
            const validation = isValidName(trimmedArgName);
            if (!validation.valid) {
                alert(`Argument: ${validation.message}`);
                return;
            }
            if (args.some(arg => arg.name === trimmedArgName)) {
                alert('Argument o tej nazwie już istnieje.');
                return;
            }
            setArgs([...args, { name: trimmedArgName, type: argType }]);
            setArgName('');
            setArgType('integer');
        }
    };

    const handleRemoveArgument = (index) => {
        setArgs(args.filter((_, i) => i !== index));
    };

    const handleSaveClick = () => {
        const trimmedFuncName = name.trim();
        if(trimmedFuncName) {
            const funcNameValidation = isValidName(trimmedFuncName);
            if (!funcNameValidation.valid) {
                alert(`Nazwa funkcji: ${funcNameValidation.message}`);
                return;
            }
            const argNames = args.map(a => a.name);
            if (new Set(argNames).size !== argNames.length) {
                alert('Nazwy argumentów muszą być unikalne.');
                return;
            }
            for(const arg of args){
                const argValidation = isValidName(arg.name);
                if (!argValidation.valid) {
                    alert(`Argument "${arg.name}": ${argValidation.message}`);
                    return;
                }
            }

            // Przekaż returnType do funkcji zapisu
            if (isEditing) {
                onUpdate(editingFunctionId, { name: trimmedFuncName, args, returnType });
            } else {
                console.log("Tworze nowa funkcje"); // TODO KONTYNUOWAĆ DEBUGOWANIE W TYM MIEJSCU
                onSave({ name: trimmedFuncName, args, returnType });
            }
        } else {
            alert('Nazwa funkcji nie może być pusta.');
        }
    };

    if (!open) return null;

    return createPortal(
        <>
            <div onClick={onCancel} style={{ position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.45)', zIndex: 100 }} />
            <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 101, width: '90%', maxWidth: 500, background: 'white', borderRadius: 12, boxShadow: '0 10px 30px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>
                        {isEditing ? 'Edytuj Funkcję' : 'Definiuj Nową Funkcję'}
                    </h3>
                    <button onClick={onCancel} style={{ border: 'none', background: 'transparent', fontSize: 20, cursor: 'pointer', color: '#6b7280' }}>×</button>
                </div>
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {/* ZMIANA: Użycie flexboxa do ułożenia nazwy i typu zwracanego obok siebie */}
                    <div style={{display: 'flex', gap: 8, alignItems: 'center'}}>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 2 }}>
                            <span style={{ fontSize: 12, color: '#6b7280' }}>Nazwa funkcji</span>
                            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="np. obliczSume" style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}/>
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                            <span style={{ fontSize: 12, color: '#6b7280' }}>Typ zwracany</span>
                            <select value={returnType} onChange={(e) => setReturnType(e.target.value)} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}>
                                <option value="void">void</option>
                                <optgroup label="Podstawowe">
                                    {basicTypes.map(type => <option key={type} value={type}>{type}</option>)}
                                </optgroup>
                                {schemaNames.length > 0 && (
                                    <optgroup label="Schematy">
                                        {schemaNames.map(name => <option key={name} value={name}>{name}</option>)}
                                    </optgroup>
                                )}
                            </select>
                        </label>
                    </div>

                    <div>
                        <span style={{ fontSize: 12, color: '#6b7280', display: 'block', marginBottom: 6 }}>Argumenty</span>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <input type="text" value={argName} onChange={(e) => setArgName(e.target.value)} placeholder="Nazwa argumentu" style={{ flex: 2, padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}/>
                            <select value={argType} onChange={(e) => setArgType(e.target.value)} style={{ flex: 1, padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}>
                                <optgroup label="Podstawowe">
                                    {basicTypes.map(type => <option key={type} value={type}>{type}</option>)}
                                </optgroup>
                                {schemaNames.length > 0 && (
                                    <optgroup label="Schematy">
                                        {schemaNames.map(name => <option key={name} value={name}>{name}</option>)}
                                    </optgroup>
                                )}
                            </select>
                            <button onClick={handleAddArgument} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #10b981', background: '#dcfce7', color: '#166534', cursor: 'pointer' }}>Dodaj</button>
                        </div>
                    </div>
                    <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px', minHeight: 60, maxHeight: 150, overflowY: 'auto' }}>
                        {args.length > 0 ? args.map((arg, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderBottom: '1px solid #f3f4f6' }}>
                                <span><strong>{arg.name}</strong> ({arg.type})</span>
                                <button onClick={() => handleRemoveArgument(i)} style={{border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer'}}>Usuń</button>
                            </div>
                        )) : <span style={{color: '#9ca3af'}}>Brak zdefiniowanych argumentów.</span>}
                    </div>
                </div>
                <div style={{ padding: '12px 16px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button onClick={onCancel} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>Anuluj</button>
                    <button onClick={handleSaveClick} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #2563eb', background: '#2563eb', color: '#fff', cursor: 'pointer' }}>
                        {isEditing ? 'Zapisz Zmiany' : 'Zapisz i Utwórz'}
                    </button>
                </div>
            </div>
        </>,
        document.body
    );
}

export default FunctionDefinitionModal;