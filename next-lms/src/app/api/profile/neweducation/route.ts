import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/authUtils';
import { ResultSetHeader } from 'mysql2';

export async function POST(req: Request) {
    const decoded = await verifyToken(req);
    if (!decoded) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = decoded.id;

    try {
        const body = await req.json();
        const {
            institute_id,
            degree_id,
            graduation_date,
            institute_location,
        } = body;

        // Note: legacy code checked degree_id or graduation_date
        if (!degree_id || !graduation_date) {
            return NextResponse.json({ message: "Required education fields (degree_id, graduation_date) are missing." }, { status: 400 });
        }

        const sql = `
          INSERT INTO user_education (user_id, institute_id, degree_id, graduation_date, location)
          VALUES (?, ?, ?, ?, ?);
        `;
        const [result] = await pool.query<ResultSetHeader>(sql, [
            userId,
            institute_id,
            degree_id,
            new Date(graduation_date).toISOString().slice(0, 10),
            institute_location,
        ]);

        return NextResponse.json({
            message: "Education added successfully.",
            educationId: result.insertId,
        }, { status: 201 });

    } catch (error) {
        console.error("Error inserting education:", error);
        return NextResponse.json({ error: "Database query failed" }, { status: 500 });
    }
}
