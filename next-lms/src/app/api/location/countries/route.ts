import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
    try {
        const [rows] = await pool.query('SELECT id, name FROM countries ORDER BY name ASC');
        return NextResponse.json(rows);
    } catch (error) {
        console.error('Error fetching countries:', error);
        return NextResponse.json({ message: 'Database query failed' }, { status: 500 });
    }
}
