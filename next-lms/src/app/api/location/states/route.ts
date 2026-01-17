import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
    try {
        const { country_id } = await req.json();

        if (!country_id) {
            return NextResponse.json({ error: "country_id is required" }, { status: 400 });
        }

        const [rows] = await pool.query<RowDataPacket[]>(
            'SELECT id, name FROM states WHERE country_id = ? ORDER BY name ASC',
            [country_id]
        );

        if (rows.length === 0) {
            return NextResponse.json({ message: "No states found for this country" }, { status: 404 });
        }

        return NextResponse.json(rows);

    } catch (error) {
        console.error('Error fetching states:', error);
        return NextResponse.json({ error: "Database query failed" }, { status: 500 });
    }
}
