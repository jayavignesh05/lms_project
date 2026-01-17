import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/authUtils';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function PUT(req: Request) {
    const decoded = await verifyToken(req);
    if (!decoded) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = decoded.id;

    try {
        const body = await req.json();
        const { skills } = body; // Array of strings e.g. ["React", "Java"]

        if (!Array.isArray(skills)) {
            return NextResponse.json({ error: "Skills must be an array" }, { status: 400 });
        }

        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            // 1. Delete old mappings
            await connection.query("DELETE FROM user_skills WHERE user_id = ?", [userId]);

            // 2. Process each skill
            for (const skillName of skills) {
                let skillId;

                // Check if skill exists
                const [existing] = await connection.query<RowDataPacket[]>(
                    "SELECT id FROM skills WHERE name = ?",
                    [skillName]
                );

                if (existing.length > 0) {
                    skillId = existing[0].id;
                } else {
                    // Create new skill
                    const [inserted] = await connection.query<ResultSetHeader>(
                        "INSERT INTO skills (name) VALUES (?)",
                        [skillName]
                    );
                    skillId = inserted.insertId;
                }

                // 3. Link user to skill
                await connection.query(
                    "INSERT INTO user_skills (user_id, skill_id) VALUES (?, ?)",
                    [userId, skillId]
                );
            }

            await connection.commit();
            return NextResponse.json({ message: "Skills updated successfully" });

        } catch (error) {
            await connection.rollback();
            console.error("Skills Update Error:", error);
            return NextResponse.json({ error: "Database failed during skills update" }, { status: 500 });
        } finally {
            connection.release();
        }

    } catch (error) {
        console.error("Update Skills Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
