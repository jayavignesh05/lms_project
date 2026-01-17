import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ResultSetHeader } from 'mysql2';

export async function GET() {
    try {
        const [rows] = await pool.query('SELECT id, name FROM institutes ORDER BY name ASC');
        return NextResponse.json(rows);
    } catch (error) {
        console.error('Error fetching institutes:', error);
        return NextResponse.json({ error: "Database query failed" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const { name } = await req.json();

        if (!name) {
            return NextResponse.json({ error: "name is required" }, { status: 400 });
        }

        const [result] = await pool.query<ResultSetHeader>(
            'INSERT INTO institutes (name) VALUES (?)',
            [name]
        );

        return NextResponse.json({
            message: "Institute added successfully",
            instituteId: result.insertId,
        }, { status: 201 });

    } catch (error) {
        console.error('Error adding institute:', error);
        return NextResponse.json({ error: "Database query failed" }, { status: 500 });
    }
}
