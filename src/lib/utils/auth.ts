
import {NextRequest} from 'next/server';

export interface DecodedToken {
  uid: string;
  email?: string;
  name?: string;
  dbId?: number;
  role?: 'customer' | 'admin' | 'delivery';
  auth_time: number;
  iat: number;
  exp: number;
  aud: string;
  iss: string;
  sub: string;
}

const USE_FAKE_AUTH = process.env.NEXT_PUBLIC_USE_FAKE_AUTH === 'true';

/**
 * Gets the fake user from the header. This is the primary method for authentication
 * in the local development environment.
 * @param req - The NextRequest object.
 * @returns The decoded token payload if valid, otherwise null.
 */
export const getDecodedToken = async (
  req: NextRequest
): Promise<DecodedToken | null> => {
  if (USE_FAKE_AUTH) {
    const fakeUserHeader = req.headers.get('X-Fake-Auth-User');
    if (fakeUserHeader) {
      try {
        const fakeUser = JSON.parse(fakeUserHeader);
        // Ensure the fake token has the required fields
        if (!fakeUser.id || !fakeUser.role) {
            console.error("Fake auth user object is missing 'id' or 'role'.", fakeUser);
            return null;
        }
        return {
          uid: `fake_${fakeUser.id}`,
          email: fakeUser.email,
          name: fakeUser.name,
          role: fakeUser.role,
          dbId: fakeUser.id,
          // Fill in other required fields for DecodedToken interface
          auth_time: Math.floor(Date.now() / 1000),
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + 3600,
          sub: `fake_${fakeUser.id}`,
          aud: 'florarte-online',
          iss: 'https://securetoken.google.com/florarte-online',
        };
      } catch (e) {
        console.error("Failed to parse fake auth header:", e);
        return null;
      }
    }
  }
  
  return null;
};


/**
 * Middleware simulated to protect routes that require authentication.
 */
export const isAuthenticated = async (req: NextRequest): Promise<boolean> => {
  const decodedToken = await getDecodedToken(req);
  return !!decodedToken && !!decodedToken.dbId;
};

/**
 * Middleware simulated to protect routes that require an admin role.
 */
export const isAdmin = async (req: NextRequest): Promise<boolean> => {
    const decodedToken = await getDecodedToken(req);
    return !!decodedToken && decodedToken.role === 'admin';
};
