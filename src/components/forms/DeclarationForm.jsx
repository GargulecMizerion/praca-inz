import React from 'react';
import { dataTypes } from "/src/config/consts.js"

export default function DeclarationForm({ data, setData }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, color: '#6b7280' }}>Nazwa zmiennej</span>
                <input
                    type="text"
                    value={data.name || ''}
                    onChange={(e) => setData({ ...data, name: e.target.value })}
                    placeholder="np. licznik"
                    style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db', outline: 'none' }}
                />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, color: '#6b7280' }}>Typ</span>
                <select
                    value={data.type || 'integer'}
                    onChange={(e) => setData({ ...data, type: e.target.value })}
                    style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db' }}
                >
                    {dataTypes.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </select>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <input
                    type="checkbox"
                    checked={data.isArray || false}
                    onChange={(e) => setData({ ...data, isArray: e.target.checked })}
                />
                <span>Czy tablica?</span>
            </label>
        </div>
    );
}