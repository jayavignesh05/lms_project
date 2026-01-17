import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(req: Request, { params }: { params: { courseId: string } }) {
    try {
        const { courseId } = params;

        const sql = `
          SELECT * FROM course_quizzes 
          WHERE course_id = ?
        `;

        const [rows] = await pool.query<RowDataPacket[]>(sql, [courseId]);

        return NextResponse.json(rows);
    } catch (error) {
        console.error("Quiz Error:", error);
        return NextResponse.json({ error: "Failed to fetch questions" }, { status: 500 });
    }
}
