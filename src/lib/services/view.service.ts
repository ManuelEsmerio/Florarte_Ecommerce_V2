
import db from '../db';
import { format, subMonths, getMonth, getYear } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Activity } from '../definitions';

interface MonthlySales {
  year: number;
  month: number;
  total_sales: number;
}
interface MonthlyNewUsers {
  year: number;
  month: number;
  new_users: number;
}
interface MonthlyOrders {
  year: number;
  month: number;
  total_orders: number;
}
interface MonthlySalesForChart {
  name: string;
  total: number;
}
interface CategorySalesForChart {
  name: string;
  total_sales: number;
}
interface RecentOrder {
  id: number;
  customer_name: string;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
}


export const viewService = {
  getMonthlySales: async (year: number, month: number): Promise<MonthlySales | null> => {
    const [rows] = await db.query('SELECT * FROM vw_monthly_sales WHERE year = ? AND month = ?', [year, month]);
    if ((rows as any[]).length === 0) return null;
    const row = (rows as any)[0];
    return { ...row, total_sales: parseFloat(row.total_sales) };
  },
  
  getNewUsers: async (year: number, month: number): Promise<MonthlyNewUsers | null> => {
    const [rows] = await db.query('SELECT * FROM vw_monthly_new_users WHERE year = ? AND month = ?', [year, month]);
    return (rows as any)[0] || null;
  },

  getMonthlyOrders: async (year: number, month: number): Promise<MonthlyOrders | null> => {
    const [rows] = await db.query('SELECT * FROM vw_monthly_orders WHERE year = ? AND month = ?', [year, month]);
    return (rows as any)[0] || null;
  },

  getSalesForLastSixMonths: async (): Promise<MonthlySalesForChart[]> => {
    const now = new Date();
    const result: MonthlySalesForChart[] = [];

    for (let i = 5; i >= 0; i--) {
        const date = subMonths(now, i);
        const month = getMonth(date) + 1; // getMonth is 0-indexed
        const year = getYear(date);
        const monthName = format(date, 'MMM', { locale: es });
        
        const monthlyData = await viewService.getMonthlySales(year, month);
        result.push({
            name: monthName,
            total: monthlyData?.total_sales || 0,
        });
    }
    return result;
  },
  
  getSalesByCategoriesForCurrentMonth: async (): Promise<CategorySalesForChart[]> => {
    const now = new Date();
    const year = getYear(now);
    const month = getMonth(now) + 1;
    const query = 'SELECT * FROM vw_monthly_sales_by_category WHERE year = ? AND month = ?';
    const [rows] = await db.query(query, [year, month]);
    return (rows as any[]).map(row => ({ name: row.category_name, total_sales: parseFloat(row.total_sales) })) as CategorySalesForChart[];
  },

  getRecentOrders: async (): Promise<RecentOrder[]> => {
    const [rows] = await db.query('SELECT * FROM vw_recent_orders LIMIT 5');
    return (rows as any[]).map(row => ({...row, total: parseFloat(row.total || 0)})) as RecentOrder[];
  },

  getRecentActivity: async (): Promise<Activity[]> => {
    const connection = await db.getConnection();
    try {
        const recentOrdersQuery = `
            SELECT o.id, o.created_at, CONCAT(u.first_name, ' ', u.last_name) as customer_name
            FROM orders o
            JOIN users u ON o.user_id = u.id
            ORDER BY o.created_at DESC
            LIMIT 3;
        `;
        const [orderRows] = await connection.query(recentOrdersQuery);

        const recentUsersQuery = `
            SELECT id, created_at, CONCAT(first_name, ' ', last_name) as user_name
            FROM users
            ORDER BY created_at DESC
            LIMIT 3;
        `;
        const [userRows] = await connection.query(recentUsersQuery);
        
        const activities: any[] = [];

        (orderRows as any[]).forEach(row => {
            activities.push({
                type: 'new_order',
                timestamp: row.created_at,
                entity_id: row.id,
                details: { customer_name: row.customer_name }
            });
        });
        
        (userRows as any[]).forEach(row => {
            activities.push({
                type: 'new_user',
                timestamp: row.created_at,
                entity_id: row.id,
                details: { user_name: row.user_name }
            });
        });
        
        // Combine, sort by timestamp descending, and take the latest 5
        activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        
        return activities.slice(0, 5) as Activity[];

    } catch (error) {
        console.error("Error fetching recent activity:", error);
        // In case of error, return an empty array to avoid breaking the dashboard
        return [];
    } finally {
        connection.release();
    }
  }
};
