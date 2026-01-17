import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
    try {
        const [rows] = await pool.query('SELECT id, name FROM current_status ORDER BY name ASC');
        return NextResponse.json(rows);
    } catch (error) {
        console.error('Error fetching current status:', error);
        return NextResponse.json({ message: 'Database query failed' }, { status: 500 });
    }
}
