import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
    try {
        const [rows] = await pool.query('SELECT * FROM gender');
        return NextResponse.json(rows);
    } catch (error) {
        console.error('Error fetching genders:', error);
        return NextResponse.json({ message: 'Failed to fetch genders' }, { status: 500 });
    }
}
