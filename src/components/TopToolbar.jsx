import React from 'react';

const buttonStyle = {
    padding: '6px 10px',
    borderRadius: 8,
    border: '1px solid #d1d5db',
    cursor: 'pointer'
};

export const TopToolbar = ({ maps, currentMapId, switchMap, createNewMap, addNode }) => (
    <div style={{ position: 'absolute', top: 16, left: 16, background: 'rgba(255,255,255,0.9)', border: '1px solid #e5e7eb', borderRadius: 12, padding: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.08)', display: 'flex', gap: 8, alignItems: 'center', zIndex: 10 }}>
        <select value={currentMapId} onChange={(e) => switchMap(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fff' }}>
            {maps.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <button onClick={createNewMap} style={{ ...buttonStyle, background: '#fef3c7' }}>+ Nowy schemat</button>
        <button onClick={() => addNode('declaration')} style={{ ...buttonStyle, background: '#f9fafb' }}>+ Deklaracja</button>
        <button onClick={() => addNode('assign')} style={{ ...buttonStyle, background: '#eef2ff' }}>+ Przypisanie</button>
        <button onClick={() => addNode('decision')} style={{ ...buttonStyle, background: '#faf5ff' }}>+ Decyzja</button>
        <button onClick={() => addNode('loop')} style={{ ...buttonStyle, background: '#ecfeff' }}>+ Pętla</button>
    </div>
);