import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/authUtils';

export async function PUT(req: Request) {
    const decoded = await verifyToken(req);
    if (!decoded) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = decoded.id;

    try {
        const body = await req.json();
        const { id, institute_id, degree_id, graduation_date, location } = body;

        const sql = `
          UPDATE user_education 
          SET institute_id = ?, degree_id = ?, graduation_date = ?, location = ?
          WHERE id = ? AND user_id = ?;
        `;
        await pool.query(sql, [
            institute_id,
            degree_id,
            new Date(graduation_date).toISOString().slice(0, 10),
            location,
            id,
            userId,
        ]);

        return NextResponse.json({ message: "Education details updated successfully." });

    } catch (error: any) {
        console.error("Error updating education:", error);
        return NextResponse.json({
            error: "Database query failed during education update.",
            details: error.message,
        }, { status: 500 });
    }
}
