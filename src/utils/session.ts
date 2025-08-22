// src/utils/session.ts
import { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getDecodedToken, UserSession } from './auth';

/**
 * Gets a unique session ID for the user.
 * If the user is logged in, it uses their database user ID.
 * If the user is a guest, it gets the ID from cookies or generates a new one.
 * @param req The NextRequest object.
 * @returns The session ID string.
 */
export function getSessionId(req: NextRequest): string {
    const sessionCookie = req.cookies.get('session_id');

    if (sessionCookie?.value) {
        return sessionCookie.value;
    }

    const newSessionId = uuidv4();
    return newSessionId;
}

/**
 * An async version that prioritizes logged-in user's ID.
 */
export async function getSession(req: NextRequest): Promise<{ id: string, isNew: boolean, user: UserSession | null }> {
    // Check for logged-in user first
    const user = await getDecodedToken(req);
    if (user && user.dbId) {
        // Use a prefix to distinguish user sessions from guest sessions
        return { id: `user-${user.dbId}`, isNew: false, user };
    }

    // Handle guest user
    const sessionCookie = req.cookies.get('session_id');
    if (sessionCookie?.value) {
        return { id: sessionCookie.value, isNew: false, user: null };
    }

    const newSessionId = uuidv4();
    return { id: newSessionId, isNew: true, user: null };
}
