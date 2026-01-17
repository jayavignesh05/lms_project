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
            company_id,
            designation_id,
            joining_date,
            relieving_date,
            company_location,
        } = body;

        if (!designation_id || !joining_date) {
            return NextResponse.json({ message: "Required experience fields (designation_id, joining_date) are missing." }, { status: 400 });
        }

        const sql = `
          INSERT INTO user_experience (user_id, company_id, designation_id, joining_date, relieving_date, company_location)
          VALUES (?, ?, ?, ?, ?, ?);
        `;
        const [result] = await pool.query<ResultSetHeader>(sql, [
            userId,
            company_id,
            designation_id,
            joining_date,
            relieving_date || null,
            company_location,
        ]);

        return NextResponse.json({
            message: "Experience added successfully.",
            experienceId: result.insertId,
        }, { status: 201 });

    } catch (error: any) {
        console.error("Error inserting experience:", error);
        return NextResponse.json({ error: "Database query failed", details: error.message }, { status: 500 });
    }
}
