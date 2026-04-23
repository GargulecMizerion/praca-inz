import React, { useEffect, useRef } from 'react';

function Console({ logs, onClear }) {
    const endRef = useRef(null);

    // Automatyczne przewijanie do dołu przy nowym logu
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    return (
        <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 180,
            background: '#1e293b',
            color: '#f8fafc',
            borderTop: '4px solid #334155',
            fontFamily: 'monospace',
            fontSize: 13,
            display: 'flex',
            flexDirection: 'column',
            zIndex: 50,
            boxShadow: '0 -4px 20px rgba(0,0,0,0.2)'
        }}>
            {/* Pasek nagłówka konsoli */}
            <div style={{
                padding: '6px 12px',
                background: '#0f172a',
                borderBottom: '1px solid #334155',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <span style={{ fontWeight: 700, color: '#94a3b8', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Konsola Wyjściowa
                </span>
                <button
                    onClick={onClear}
                    style={{
                        background: 'transparent',
                        border: '1px solid #475569',
                        color: '#94a3b8',
                        borderRadius: 4,
                        padding: '2px 8px',
                        fontSize: 11,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.background = '#334155'}
                    onMouseOut={(e) => e.target.style.background = 'transparent'}
                >
                    Wyczyść
                </button>
            </div>

            {/* Obszar logów */}
            <div style={{
                flex: 1,
                padding: '10px 12px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 4
            }}>
                {logs.length === 0 && (
                    <div style={{ color: '#475569', fontStyle: 'italic' }}>Brak danych wyjściowych...</div>
                )}
                {logs.map((log, index) => (
                    <div key={index} style={{ borderBottom: '1px solid #334155', paddingBottom: 2 }}>
                        <span style={{ color: '#64748b', marginRight: 8 }}>[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                        <span>{log.message}</span>
                    </div>
                ))}
                <div ref={endRef} />
            </div>
        </div>
    );
}

export default Console;