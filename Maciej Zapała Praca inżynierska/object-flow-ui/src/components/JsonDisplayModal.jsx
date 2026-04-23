import React, { useState, useCallback } from 'react';
import { createPortal } from 'react-dom';

function JsonDisplayModal({ open, title, jsonData, onClose }) {
    const [copyButtonText, setCopyButtonText] = useState('Skopiuj do schowka');

    const handleCopy = useCallback(() => {
        navigator.clipboard.writeText(jsonData).then(() => {
            setCopyButtonText('Skopiowano!');
            setTimeout(() => setCopyButtonText('Skopiuj do schowka'), 2000);
        }).catch(err => {
            setCopyButtonText('Błąd kopiowania');
            console.error('Could not copy text: ', err);
        });
    }, [jsonData]);

    if (!open) {
        return null;
    }

    return createPortal(
        <>
            <div
                onClick={onClose}
                style={{
                    position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.45)', zIndex: 100,
                }}
            />
            <div
                style={{
                    position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                    zIndex: 101, width: '90%', maxWidth: 600, background: 'white',
                    borderRadius: 12, boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                    display: 'flex', flexDirection: 'column', height: '70vh',
                }}
            >
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>{title}</h3>
                    <button onClick={onClose} style={{ border: 'none', background: 'transparent', fontSize: 20, cursor: 'pointer', color: '#6b7280' }}>×</button>
                </div>
                <div style={{ padding: 16, flex: 1, overflow: 'hidden' }}>
                    <textarea
                        readOnly
                        value={jsonData}
                        style={{
                            width: '100%', height: '100%', border: '1px solid #d1d5db',
                            borderRadius: 8, resize: 'none', fontFamily: 'monospace', fontSize: 13,
                            padding: '8px 10px',
                        }}
                    />
                </div>
                <div style={{ padding: '12px 16px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button onClick={onClose} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>Zamknij</button>
                    <button onClick={handleCopy} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #2563eb', background: '#2563eb', color: '#fff', cursor: 'pointer', minWidth: 140 }}>{copyButtonText}</button>
                </div>
            </div>
        </>,
        document.body
    );
}

export default JsonDisplayModal;
