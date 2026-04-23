import React from 'react';
import { createPortal } from 'react-dom';

// ZMIANA: Dodano prop isValidName
function SchemaSettingsModal({ open, schemaName, setSchemaName, symbols = {}, form = {}, setForm, onCancel, onSave, onRemoveSymbol, isValidName, schemaNames = [], basicTypes = [] }) {
    if (!open) {
        return null;
    }

    // ZMIANA: Walidacja przed wywołaniem onSave (dodaniem)
    const handleAddGlobalVariable = () => {
        const name = form.name?.trim();
        if (!name) {
            alert('Nazwa zmiennej globalnej nie może być pusta.'); // Prosty alert
            return;
        }
        // Zmienne globalne mogą potencjalnie zaczynać się wielką literą,
        // ale na razie trzymamy się `isValidIdentifierName`. Można to zmienić.
        const validation = isValidName(name); // Używamy isValidIdentifierName
        if (!validation.valid) {
            alert(`Zmienna globalna: ${validation.message}`); // Prosty alert
            return;
        }
        // Wywołaj onSave tylko jeśli walidacja przeszła pomyślnie
        onSave();
    };

    return createPortal(
        <>
            <div
                onClick={onCancel}
                style={{
                    position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.45)', zIndex: 100,
                }}
            />
            <div
                style={{
                    position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                    zIndex: 101, width: '90%', maxWidth: 500, background: 'white',
                    borderRadius: 12, boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                    display: 'flex', flexDirection: 'column',
                }}
            >
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>Ustawienia Schematu</h3>
                    <button onClick={onCancel} style={{ border: 'none', background: 'transparent', fontSize: 20, cursor: 'pointer', color: '#6b7280' }}>×</button>
                </div>
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <span style={{ fontSize: 12, color: '#6b7280' }}>Nazwa schematu</span>
                        <input type="text" value={schemaName} onChange={(e) => setSchemaName(e.target.value)} placeholder="np. Mój Pierwszy Schemat" style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}/>
                    </label>

                    <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 16 }}>
                        <h4 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 600 }}>Zmienne Globalne</h4>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
                            <input type="text" value={form.name || ''} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Nazwa zmiennej" style={{ flex: 2, padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}/>
                            {/* ZMIANA: Dynamiczne opcje typu */}
                            <select value={form.type || 'integer'} onChange={(e) => setForm(f => ({ ...f, type: e.target.value }))} style={{ flex: 1, padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}>
                                <optgroup label="Podstawowe">
                                    {basicTypes.map(type => <option key={type} value={type}>{type}</option>)}
                                </optgroup>
                                {schemaNames.length > 0 && (
                                    <optgroup label="Schematy">
                                        {schemaNames.map(name => <option key={name} value={name}>{name}</option>)}
                                    </optgroup>
                                )}
                            </select>
                        </div>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                            <input type="checkbox" checked={form.isArray || false} onChange={(e) => setForm(f => ({ ...f, isArray: e.target.checked }))} />
                            <span>Czy tablica?</span>
                        </label>
                        {/* ZMIANA: Przycisk wywołuje teraz handleAddGlobalVariable */}
                        <button onClick={handleAddGlobalVariable} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #10b981', background: '#dcfce7', color: '#166534', cursor: 'pointer', alignSelf: 'flex-start' }}>Dodaj zmienną globalną</button>
                    </div>

                    <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px', minHeight: 60, maxHeight: 150, overflowY: 'auto' }}>
                        {Object.keys(symbols).length > 0 ? Object.entries(symbols).map(([name, value]) => {
                            if (typeof value !== 'object' || value === null || typeof value.type !== 'string') {
                                console.warn(`Pominięto uszkodzony wpis w 'symbols' dla klucza: ${name}`); return null;
                            }
                            const { type, isArray } = value;
                            return (
                                <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderBottom: '1px solid #f3f4f6' }}>
                                    <span><strong>{name}</strong> ({type}{isArray ? '[]' : ''})</span>
                                    <button onClick={() => onRemoveSymbol(name)} style={{border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: 14, padding: '2px 5px'}}>Usuń</button>
                                </div>
                            );
                        }) : <span style={{color: '#9ca3af'}}>Brak zdefiniowanych zmiennych globalnych.</span>}
                    </div>
                </div>
                <div style={{ padding: '12px 16px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button onClick={onCancel} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>Zamknij</button>
                    {/* ZMIANA: Przycisk Zapisz jest teraz tylko do zapisania zmiany nazwy schematu */}
                    <button onClick={onSave} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #2563eb', background: '#2563eb', color: '#fff', cursor: 'pointer' }}>Zapisz Zmianę Nazwy</button>

                </div>
            </div>
        </>,
        document.body
    );
}

export default SchemaSettingsModal;

