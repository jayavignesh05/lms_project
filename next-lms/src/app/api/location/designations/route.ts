import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ResultSetHeader } from 'mysql2';

export async function GET() {
    try {
        const [rows] = await pool.query('SELECT id, name FROM designations ORDER BY name ASC');
        return NextResponse.json(rows);
    } catch (error) {
        console.error('Error fetching designations:', error);
        return NextResponse.json({ error: "Database query failed" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const { name } = await req.json();

        if (!name) {
            return NextResponse.json({ error: "Name is required for insert" }, { status: 400 });
        }

        const [result] = await pool.query<ResultSetHeader>(
            'INSERT INTO designations (name) VALUES (?)',
            [name]
        );

        return NextResponse.json({
            message: "Designation added successfully",
            designationId: result.insertId,
        }, { status: 201 });

    } catch (error) {
        console.error('Error adding designation:', error);
        return NextResponse.json({ error: "Database query failed" }, { status: 500 });
    }
}
