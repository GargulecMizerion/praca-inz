import { useState, useEffect } from 'react';

const initialFormState = { name: '', type: 'integer', isArray: false };

export default function DeclarationSidebar({ open, onClose, onSave }) {
    const [declForm, setDeclForm] = useState(initialFormState);

    // Resetuj formularz za każdym razem, gdy panel jest otwierany
    useEffect(() => {
        if (open) {
            setDeclForm(initialFormState);
        }
    }, [open]);

    const handleSave = () => {
        // Przekazujemy dane z formularza do komponentu nadrzędnego
        onSave(declForm);
    };

    const sidebarStyle = {
        position: 'absolute',
        top: 0,
        right: 0,
        height: '100%',
        width: 360,
        background: 'linear-gradient(180deg, rgba(255,255,255,0.98), rgba(250,250,250,0.98))',
        borderLeft: '1px solid #e5e7eb',
        boxShadow: '-12px 0 30px rgba(0,0,0,0.08)',
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 240ms ease',
        display: 'flex',
        flexDirection: 'column',
        padding: 16,
        zIndex: 20,
        backdropFilter: 'saturate(1.2) blur(2px)',
    };

    return (
        <div style={sidebarStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ fontWeight: 800, fontSize: 16 }}>Ustawienia deklaracji</div>
                <button onClick={onClose} aria-label="Zamknij" style={{ border: '1px solid #e5e7eb', background: '#fff', borderRadius: 8, padding: '4px 8px', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ fontSize: 12, color: '#6b7280' }}>Nazwa zmiennej</span>
                    <input type="text" value={declForm.name} onChange={(e) => setDeclForm((f) => ({ ...f, name: e.target.value }))} placeholder="np. licznik" style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db', outline: 'none' }} />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ fontSize: 12, color: '#6b7280' }}>Typ</span>
                    <select value={declForm.type} onChange={(e) => setDeclForm((f) => ({ ...f, type: e.target.value }))} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }} >
                        <option value="integer">integer</option>
                        <option value="double">double</option>
                        <option value="string">string</option>
                        <option value="boolean">boolean</option>
                    </select>
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <input type="checkbox" checked={declForm.isArray} onChange={(e) => setDeclForm((f) => ({ ...f, isArray: e.target.checked }))} /> <span>Czy tablica?</span>
                </label>
            </div>
            <div style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
                <button onClick={onClose} style={{ flex: 1, padding: '8px 12px', borderRadius: 10, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>Anuluj</button>
                <button onClick={handleSave} style={{ flex: 1, padding: '8px 12px', borderRadius: 10, border: '1px solid #2563eb', background: '#2563eb', color: '#fff', cursor: 'pointer' }}>Zapisz</button>
            </div>
        </div>
    );
}