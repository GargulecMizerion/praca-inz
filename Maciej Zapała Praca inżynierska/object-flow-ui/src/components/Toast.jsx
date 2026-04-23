import { useEffect } from 'react';
import { toastStyle} from "../config/styles.js";

export default function Toast({ message, onClear }) {
    useEffect(() => {
        if (!message) return;

        const timer = setTimeout(() => {
            onClear();
        }, 3000);

        return () => clearTimeout(timer);
    }, [message, onClear]);

    if (!message) {
        return null;
    }

    return (
        <div style={toastStyle}>
            {message}
        </div>
    );
}