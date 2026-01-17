import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
    try {
        const [rows] = await pool.query('SELECT * FROM master_app_module');
        return NextResponse.json(rows);
    } catch (error) {
        console.error('Error fetching sidebar data:', error);
        return NextResponse.json({ message: 'Failed to fetch sidebar data' }, { status: 500 });
    }
}
