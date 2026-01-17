import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcrypt';
import { ResultSetHeader } from 'mysql2';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const {
            first_name,
            last_name,
            email_id,
            contact_no,
            linkedin_url,
            bio,
            gender_id,
            date_of_birth,
            current_status_id,
            password,
            addresses,
        } = body;

        if (!first_name || !last_name || !email_id || !password || !contact_no) {
            return NextResponse.json({ message: "Required user fields are missing." }, { status: 400 });
        }

        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);

            const userInsertSql =
                "INSERT INTO users (first_name, last_name, email_id, contact_no, linkedin_url, bio, gender_id, date_of_birth, current_status_id, password) VALUES (?, ?, ?, ?, ?,?, ?, ?, ?, ?)";

            const [userResult] = await connection.query<ResultSetHeader>(userInsertSql, [
                first_name,
                last_name,
                email_id,
                contact_no,
                linkedin_url || null,
                bio || null,
                gender_id || null,
                date_of_birth || null,
                current_status_id || null,
                hashedPassword,
            ]);
            const newUserId = userResult.insertId;

            if (addresses && Array.isArray(addresses)) {
                for (const address of addresses) {
                    const addressInsertSql = `
              INSERT INTO addresses (user_id, address, door_no, street, area, city, pincode, countries_id, state_id)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
            `;
                    await connection.query(addressInsertSql, [
                        newUserId,
                        address.label,
                        address.door_no,
                        address.street,
                        address.area,
                        address.city,
                        address.pincode,
                        address.countries_id,
                        address.state_id,
                    ]);
                }
            }

            await connection.commit();
            return NextResponse.json({ message: "Profile created successfully.", userId: newUserId }, { status: 201 });

        } catch (error) {
            await connection.rollback();
            console.error("Profile insert transaction error:", error);
            return NextResponse.json({ error: "Database query failed during profile creation." }, { status: 500 });
        } finally {
            connection.release();
        }

    } catch (error) {
        console.error("Profile Create Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
