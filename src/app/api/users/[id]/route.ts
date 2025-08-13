

import { NextRequest } from 'next/server';
import { updateUserProfile, getUserProfile, deleteUser } from '@/lib/controllers/user.controller';
import { getDecodedToken } from '@/lib/utils/auth';

type RouteParams = {
    params: {
        id: string
    }
}

export async function GET(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    return getUserProfile(Number(params.id), decodedToken);
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    return updateUserProfile(Number(params.id), req, decodedToken);
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    return deleteUser(req, { params }, decodedToken);
}
