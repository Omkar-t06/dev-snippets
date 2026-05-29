import { initializeDatabase } from '@/database/db';
import { useEffect } from 'react';

export default function DatabaseProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    useEffect(() => {
        initializeDatabase();
    }, []);

    return children;
}