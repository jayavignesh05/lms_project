import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
    try {
        const connection = await pool.getConnection();
        await connection.ping();
        connection.release();
        return NextResponse.json({ status: 'ok', database: 'connected' });
    } catch (error: any) {
        console.error('Database connection failed:', error);
        return NextResponse.json(
            { status: 'error', message: error.message },
            { status: 500 }
        );
    }
}
