import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
    try {
        const { email_id, password } = await req.json();

        if (!email_id || !password) {
            return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
        }

        const [rows] = await pool.query<RowDataPacket[]>(
            'SELECT * FROM users WHERE email_id = ?',
            [email_id]
        );

        if (rows.length === 0) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }

        const user = rows[0];
        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
        }

        const token = jwt.sign(
            {
                id: user.user_id,
                email: user.email_id
            },
            process.env.JWT_SECRET!,
            { expiresIn: '1d' }
        );

        return NextResponse.json({
            message: 'Login successful',
            token,
            user: {
                id: user.user_id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email_id
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
