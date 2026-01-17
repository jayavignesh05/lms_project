import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || "ZXERE235SSF";

export async function verifyToken(req: Request) {
    let token: string | undefined;

    // 1. Check Authorization Header
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
    }

    // 2. Check Search Params (query string)
    if (!token) {
        const { searchParams } = new URL(req.url);
        token = searchParams.get('token') || undefined;
    }

    // 3. Note: Body check is difficult in common utility without consuming the body stream.
    // If token is in body, the caller should handle it. But we prioritize Header.

    if (!token) return null;

    try {
        const decoded: any = jwt.verify(token, JWT_SECRET);
        return decoded;
    } catch (err) {
        return null;
    }
}
