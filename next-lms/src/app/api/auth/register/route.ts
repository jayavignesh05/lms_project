import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcrypt';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function POST(req: Request) {
    try {
        const {
            first_name,
            last_name,
            email_id,
            contact_no,
            gender_id,
            date_of_birth,
            password
        } = await req.json();

        if (!email_id || !password) {
            return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
        }

        // Check if user exists
        const [existingUsers] = await pool.query<RowDataPacket[]>(
            'SELECT * FROM users WHERE email_id = ?',
            [email_id]
        );

        if (existingUsers.length > 0) {
            return NextResponse.json({ message: 'User already exists' }, { status: 409 });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert new user
        const [result] = await pool.query<ResultSetHeader>(
            `INSERT INTO users (first_name, last_name, email_id, contact_no, gender_id, date_of_birth, password) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [first_name, last_name, email_id, contact_no, gender_id, date_of_birth, hashedPassword]
        );

        return NextResponse.json({
            message: 'Registration Successful!',
            userId: result.insertId
        });

    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json({ message: 'Registration Failed' }, { status: 500 });
    }
}
