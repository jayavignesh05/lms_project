import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/authUtils';

export async function POST(req: Request) {
    // Note: Legacy implementation expects `token` in the body.
    // Since this is an upload endpoint, using header is much cleaner, but legacy body might be used.
    // Our verifyToken checks header then query, NOT body.
    // However, for compatibility, I will check body for token here manually if needed.
    // But since `verifyToken` also supports checking query params, the frontend can send token in query.
    // Let's stick to our robust verifyToken and assume standard Auth header usage.

    try {
        const body = await req.json();
        const { token, mime_type, file_data } = body;

        // Legacy compat: if token is in body, use it for manual verification if authUtils fails
        // But let's try strict approach first.
        // Actually, decoding token just needs the secret.
        // If I want to support body token, I have to verify it here.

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

        if (!file_data || !mime_type) {
            return NextResponse.json({ error: "file_data and mime_type are required" }, { status: 400 });
        }

        const buffer = Buffer.from(file_data, "base64");

        await pool.query(
            `INSERT INTO user_profile_pics (user_id, mimetype, profile_pic)
               VALUES (?, ?, ?)
               ON DUPLICATE KEY UPDATE
                 mimetype = VALUES(mimetype),
                 profile_pic = VALUES(profile_pic)`,
            [userId, mime_type, buffer]
        );

        return NextResponse.json({ message: "Profile picture updated successfully!" });

    } catch (err: any) {
        console.error("Profile Pic Upload Error:", err);
        return NextResponse.json({ error: "Failed to save profile picture", details: err.message }, { status: 500 });
    }
}
