// src/components/forms/AssignForm.jsx
import React from 'react';

export default function AssignForm({ data, setData }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, color: '#6b7280' }}>Nazwa zmiennej</span>
                <input
                    type="text"
                    value={data.varName || ''}
                    onChange={(e) => setData({ ...data, varName: e.target.value })}
                    placeholder="Do jakiej zmiennej przypisać?"
                    style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db', outline: 'none' }}
                />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, color: '#6b7280' }}>Wartość</span>
                <input
                    type="text"
                    value={data.value || ''}
                    onChange={(e) => setData({ ...data, value: e.target.value })}
                    placeholder="Jaką wartość?"
                    style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db', outline: 'none' }}
                />
            </label>
        </div>
    );
}