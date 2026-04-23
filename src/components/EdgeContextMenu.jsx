// src/components/EdgeContextMenu.jsx
import React from 'react';
import { edgeMenuButtonStyle, edgeMenuStyle } from "../config/styles.js";

export default function EdgeContextMenu({ menu, addNodeInBetween }) {
    if (!menu.visible) {
        return null;
    }

    return (
        <div style={{...edgeMenuStyle, top: menu.y, left: menu.x}}>
            <button onClick={() => addNodeInBetween('declaration', menu.edge)} style={{ ...edgeMenuButtonStyle, background: '#f9fafb' }}>+ Deklaracja</button>
            <button onClick={() => addNodeInBetween('assign', menu.edge)} style={{ ...edgeMenuButtonStyle, background: '#eef2ff' }}>+ Przypisanie</button>
            <button onClick={() => addNodeInBetween('decision', menu.edge)} style={{ ...edgeMenuButtonStyle, background: '#faf5ff' }}>+ Decyzja</button>
            <button onClick={() => addNodeInBetween('loop', menu.edge)} style={{ ...edgeMenuButtonStyle, background: '#ecfeff' }}>+ Pętla</button>
        </div>
    );
}