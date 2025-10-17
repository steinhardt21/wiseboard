import { useState, useEffect } from 'react';

/**
 * Hook to check if component has mounted on the client side.
 * Useful for preventing hydration mismatches when using theme providers or other client-only features.
 * 
 * @returns boolean - true if component has mounted, false during SSR or before hydration
 */
export function useMounted() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return mounted;
}
