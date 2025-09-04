// src/lib/data/dashboard-data.ts
import { dashboardService } from '@/services/dashboard.service';
import type { DashboardStats } from '@/lib/definitions';

/**
 * Fetches and computes all statistics required for the admin dashboard.
 * @returns A promise that resolves to the complete DashboardStats object.
 */
export const getDashboardStats = async (): Promise<DashboardStats> => {
    return await dashboardService.getDashboardStatistics();
};
