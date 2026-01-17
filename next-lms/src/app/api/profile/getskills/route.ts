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
          SELECT s.name 
          FROM user_skills us
          JOIN skills s ON us.skill_id = s.id
          WHERE us.user_id = ?
        `;
        const [results] = await pool.query<RowDataPacket[]>(sql, [userId]);

        const skillsList = results.map((row) => row.name);
        return NextResponse.json(skillsList);

    } catch (error) {
        console.error("Get Skills Error:", error);
        return NextResponse.json({ error: "Failed to fetch skills" }, { status: 500 });
    }
}
