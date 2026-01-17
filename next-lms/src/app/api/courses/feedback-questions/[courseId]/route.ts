import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(req: Request, { params }: { params: { courseId: string } }) {
    try {
        const { courseId } = params;

        const sql = `SELECT * FROM course_feedbacks WHERE course_id = ?`;

        const [rows] = await pool.query<RowDataPacket[]>(sql, [courseId]);

        return NextResponse.json(rows);
    } catch (error) {
        console.error("Feedback Error:", error);
        return NextResponse.json({ error: "Failed to fetch feedback" }, { status: 500 });
    }
}
