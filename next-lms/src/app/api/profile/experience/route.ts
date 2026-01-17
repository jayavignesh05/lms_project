import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/authUtils';
import { RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
    const decoded = await verifyToken(req);
    if (!decoded) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = decoded.id;

    try {
        const sql = `
            SELECT 
                E.id,
                E.joining_date,
                E.relieving_date,
                E.company_id,
                c.name AS company_name,
                E.company_location,
                E.designation_id,
                d.name as designation_name
            FROM 
                user_experience AS E
            LEFT JOIN 
                companies AS c ON E.company_id = c.id
            LEFT JOIN
                designations AS d ON E.designation_id = d.id
            WHERE 
                E.user_id = ?
            ORDER BY 
                E.joining_date DESC;
        `;

        const [results] = await pool.query<RowDataPacket[]>(sql, [userId]);

        return NextResponse.json(results);
    } catch (error) {
        console.error("Get Experience Error:", error);
        return NextResponse.json({ error: "Database query failed" }, { status: 500 });
    }
}
