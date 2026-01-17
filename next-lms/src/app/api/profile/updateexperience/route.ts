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
        const {
            id,
            company_id,
            designation_id,
            joining_date,
            relieving_date,
            company_location,
        } = body;

        if (!id || !company_id || !designation_id || !joining_date) {
            return NextResponse.json({ message: "Required experience fields are missing for update." }, { status: 400 });
        }

        const sql = `
          UPDATE user_experience
          SET company_id = ?, designation_id = ?, joining_date = ?, relieving_date = ?, company_location = ?
          WHERE id = ? AND user_id = ?;
        `;
        await pool.query(sql, [
            company_id,
            designation_id,
            new Date(joining_date).toISOString().slice(0, 10),
            relieving_date
                ? new Date(relieving_date).toISOString().slice(0, 10)
                : null,
            company_location,
            id,
            userId,
        ]);

        return NextResponse.json({ message: "Experience details updated successfully." });

    } catch (error) {
        console.error("Error updating experience:", error);
        return NextResponse.json({ error: "Database query failed during experience update." }, { status: 500 });
    }
}
