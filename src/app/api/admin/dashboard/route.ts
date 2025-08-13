
import { NextRequest } from 'next/server';
import { isAdmin } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { dashboardService } from '@/lib/services/dashboard.service';

/**
 * GET /api/admin/dashboard
 * Fetches aggregated statistics for the admin dashboard.
 * Requires admin authentication.
 */
export async function GET(req: NextRequest) {
    // 1. Authenticate the user and check for admin privileges.
    if (!await isAdmin(req)) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    
    try {
        // 2. Call the dashboard service to get all necessary statistics.
        // The service layer encapsulates all the business logic and data fetching.
        const stats = await dashboardService.getDashboardStats();
        
        // 3. Return a successful response with the fetched stats.
        return successResponse(stats);
    } catch (error) {
        // 4. Handle any errors that occur during the process.
        // The service layer is responsible for throwing specific, helpful errors.
        return errorHandler(error);
    }
}
