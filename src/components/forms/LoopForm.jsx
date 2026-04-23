import React from 'react';

export default function LoopForm({data, setData}) {
    return (
        <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
            <label style={{display: 'flex', flexDirection: 'column', gap: 6}}>
                <span style={{fontSize: 12, color: '#6b7280'}}>Loop</span>
                <input
                    type="text"
                    value={data.condition || ''}
                    onChange={(e) => {
                        setData({...data, condition: e.target.value})
                        console.log(data)
                    }}
                    placeholder="np. x > 5"
                    style={{padding: '8px 10px', borderRadius: 10, border: '1px solid #d1d5db', outline: 'none'}}
                />
            </label>
        </div>
    );
}