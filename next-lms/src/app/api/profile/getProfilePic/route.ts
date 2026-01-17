import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/authUtils';
import { RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { token } = body;

        let userId = null;
        const decoded = await verifyToken(req);

        if (decoded) {
            userId = decoded.id;
        } else if (token) {
            // Fallback for legacy body token
            const jwt = require('jsonwebtoken');
            try {
                const decodedManual: any = jwt.verify(token, process.env.JWT_SECRET || "ZXERE235SSF");
                userId = decodedManual.id;
            } catch (e) {
                return NextResponse.json({ error: "Invalid token in body" }, { status: 403 });
            }
        }

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const [rows] = await pool.query<RowDataPacket[]>(
            "SELECT profile_pic, mimetype FROM user_profile_pics WHERE user_id = ?",
            [userId]
        );

        if (rows.length === 0)
            return NextResponse.json({ error: "No image found" }, { status: 404 });

        const { profile_pic, mimetype } = rows[0];

        // Return image content
        return new NextResponse(profile_pic, {
            headers: {
                'Content-Type': mimetype,
                'Content-Length': profile_pic.length.toString()
            }
        });

    } catch (err: any) {
        console.error("Get Profile Pic Error:", err);
        return NextResponse.json({
            error: "Failed to fetch profile picture",
            details: err.message,
        }, { status: 500 });
    }
}
