
import { viewService } from './view.service';
import { getMonth, getYear, subMonths } from 'date-fns';

const calculateChange = (current: number, previous: number): number => {
  if (previous === 0) {
    return current > 0 ? Infinity : 0;
  }
  return ((current - previous) / previous) * 100;
};

export const dashboardService = {
  getDashboardStats: async () => {
    try {
        const now = new Date();
        const currentMonth = getMonth(now) + 1; // getMonth is 0-indexed
        const currentYear = getYear(now);
        
        const prevDate = subMonths(now, 1);
        const previousMonth = getMonth(prevDate) + 1;
        const previousYear = getYear(prevDate);

        const [
        currentSalesData,
        previousSalesData,
        currentNewCustomersData,
        previousNewCustomersData,
        currentOrdersData,
        previousOrdersData,
        monthlySales,
        categorySales,
        recentOrders,
        recentActivity,
        ] = await Promise.all([
        viewService.getMonthlySales(currentYear, currentMonth),
        viewService.getMonthlySales(previousYear, previousMonth),
        viewService.getNewUsers(currentYear, currentMonth),
        viewService.getNewUsers(previousYear, previousMonth),
        viewService.getMonthlyOrders(currentYear, currentMonth),
        viewService.getMonthlyOrders(previousYear, previousMonth),
        viewService.getSalesForLastSixMonths(),
        viewService.getSalesByCategoriesForCurrentMonth(),
        viewService.getRecentOrders(),
        viewService.getRecentActivity(),
        ]);

        const currentSales = currentSalesData?.total_sales || 0;
        const previousSales = previousSalesData?.total_sales || 0;
        
        const currentNewCustomers = currentNewCustomersData?.new_users || 0;
        const previousNewCustomers = previousNewCustomersData?.new_users || 0;

        const currentOrders = currentOrdersData?.total_orders || 0;
        const previousOrders = previousOrdersData?.total_orders || 0;

        return {
        totalSales: {
            current: currentSales,
            change: calculateChange(currentSales, previousSales),
        },
        newCustomers: {
            current: currentNewCustomers,
            change: calculateChange(currentNewCustomers, previousNewCustomers),
        },
        orders: {
            current: currentOrders,
            change: calculateChange(currentOrders, previousOrders),
        },
        salesData: monthlySales,
        categorySales: categorySales,
        recentOrders: recentOrders,
        recentActivity: recentActivity,
        };
    } catch (error) {
        if (error instanceof Error && (error as any).code === 'ER_NO_SUCH_TABLE') {
            throw new Error('Una o más vistas de la base de datos no existen. Asegúrate de ejecutar el archivo database/views.sql.');
        }
        throw error;
    }
  },
};
