export const edgeMenuStyle = {
    position: 'absolute',
    zIndex: 1000,
    background: 'white',
    border: '1px solid #e5e7eb',
    boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
    borderRadius: 12,
    padding: 8,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
}

export const edgeMenuButtonStyle = {
    padding: '6px 10px',
    borderRadius: 8,
    border: '1px solid #d1d5db',
    cursor: 'pointer',
    textAlign: 'left'
};

export const toastStyle = {
    position: 'absolute',
    left: '50%',
    bottom: 32,
    transform: 'translateX(-50%)',
    background: '#111827',
    color: '#fff',
    padding: '10px 14px',
    borderRadius: 12,
    boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
    zIndex: 30,
    maxWidth: 480,
    textAlign: 'center',
};