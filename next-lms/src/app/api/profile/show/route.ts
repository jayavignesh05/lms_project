import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/authUtils';
import { RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
    // Note: Legacy used POST, but could be GET. Keeping POST for compat, but relies on middleware/token.
    // If token is in Body, verifyToken helper won't find it easily unless we read body.
    // Assuming Header token support or Query token support.

    const decoded = await verifyToken(req);
    if (!decoded) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = decoded.id;

    try {
        const sql = `
          SELECT 
              u.id AS user_id, u.first_name, u.last_name, u.email_id, u.contact_no, 
              u.date_of_birth, u.current_status_id, u.linkedin_url,u.bio,
              a.id AS address_id, a.address, a.door_no, 
              a.street, a.area, a.city, a.pincode, a.countries_id, a.state_id,
              g.gender_name, g.id AS gender_id,
              cs.name AS current_status_name,
              c.name AS country_name, s.name AS state_name
          FROM users AS u
          LEFT JOIN gender AS g ON u.gender_id = g.id
          LEFT JOIN current_status AS cs ON u.current_status_id = cs.id
          LEFT JOIN addresses AS a ON u.id = a.user_id
          LEFT JOIN countries AS c ON a.countries_id = c.id
          LEFT JOIN states AS s ON a.state_id = s.id
          WHERE u.id = ?;
        `;
        const [results] = await pool.query<RowDataPacket[]>(sql, [userId]);

        if (results.length === 0)
            return NextResponse.json({ error: "User not found" }, { status: 404 });

        const userProfile = {
            user_id: results[0].user_id,
            first_name: results[0].first_name,
            last_name: results[0].last_name,
            email: results[0].email_id,
            contact_no: results[0].contact_no,
            linkedin_url: results[0].linkedin_url,
            bio: results[0].bio,
            gender: results[0].gender_name,
            gender_id: results[0].gender_id,
            date_of_birth: results[0].date_of_birth,
            current_status_id: results[0].current_status_id,
            current_status_name: results[0].current_status_name,
            addresses: [] as any[],
        };

        results.forEach((row) => {
            if (row.address_id) {
                userProfile.addresses.push({
                    address_id: row.address_id,
                    label: row.address,
                    door_no: row.door_no,
                    street: row.street,
                    area: row.area,
                    city: row.city,
                    pincode: row.pincode,
                    country_name: row.country_name,
                    countries_id: row.countries_id,
                    state_name: row.state_name,
                    state_id: row.state_id,
                });
            }
        });

        return NextResponse.json(userProfile);

    } catch (error) {
        console.error("Show Profile Error:", error);
        return NextResponse.json({ error: "Database query failed" }, { status: 500 });
    }
}
