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
            first_name,
            last_name,
            email_id,
            contact_no,
            linkedin_url,
            bio,
            gender_id,
            date_of_birth,
            current_status_id,
            addresses,
        } = body;

        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            const userUpdateSql = `
                UPDATE users 
                SET first_name = ?, last_name = ?, email_id = ?, contact_no = ?, linkedin_url = ?,bio = ?, gender_id = ?, date_of_birth = ?, current_status_id = ?
                WHERE id = ?;
            `;

            await connection.query(userUpdateSql, [
                first_name,
                last_name,
                email_id,
                contact_no,
                linkedin_url || null,
                bio || null,
                gender_id || null,
                date_of_birth || null,
                current_status_id || null,
                userId,
            ]);

            if (addresses && Array.isArray(addresses)) {
                for (const address of addresses) {
                    if (address.address_id) {
                        const addressUpdateSql = `
                            UPDATE addresses 
                            SET address = ?, door_no = ?, street = ?, area = ?, city = ?, pincode = ?, countries_id = ?, state_id = ?
                            WHERE id = ? AND user_id = ?;
                        `;
                        await connection.query(addressUpdateSql, [
                            address.label,
                            address.door_no,
                            address.street,
                            address.area,
                            address.city,
                            address.pincode,
                            address.countries_id,
                            address.state_id,
                            address.address_id,
                            userId,
                        ]);
                    } else {
                        const addressInsertSql = `
                            INSERT INTO addresses (user_id, address, door_no, street, area, city, pincode, countries_id, state_id)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
                        `;
                        await connection.query(addressInsertSql, [
                            userId,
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
            }

            await connection.commit();
            return NextResponse.json({ message: "Profile and addresses updated successfully." });

        } catch (error) {
            await connection.rollback();
            console.error("Update Profile Error:", error);
            return NextResponse.json({ error: "Database query failed during profile update." }, { status: 500 });
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error("Update Profile Body Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
