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
                E.graduation_date,
                d.name AS name,
                E.institute_id,
                i.name AS institute_name,
                E.location AS institute_location,
                E.degree_id
            FROM 
                user_education AS E
            LEFT JOIN 
                institutes AS i ON E.institute_id = i.id
            LEFT JOIN
                degrees AS d ON E.degree_id = d.id
    
            WHERE 
                E.user_id = ?
            ORDER BY 
                E.graduation_date DESC;
        `;

        const [results] = await pool.query<RowDataPacket[]>(sql, [userId]);

        return NextResponse.json(results);
    } catch (error) {
        console.error("Get Education Error:", error);
        return NextResponse.json({ error: "Database query failed" }, { status: 500 });
    }
}
