// src/lib/data/dashboard-data.ts
import { allOrders } from './order-data';
import { allUsers } from './user-data';
import { format, subMonths, getMonth, getYear } from 'date-fns';
import { es } from 'date-fns/locale';
import type { DashboardStats, RecentOrder, Activity } from '@/lib/definitions';

const calculateChange = (current: number, previous: number): number => {
    if (previous === 0) {
      return current > 0 ? Infinity : 0;
    }
    return ((current - previous) / previous) * 100;
};

export const getDashboardStats = (): DashboardStats => {
    const now = new Date();
    const currentMonth = getMonth(now);
    const currentYear = getYear(now);
    
    const prevDate = subMonths(now, 1);
    const previousMonth = getMonth(prevDate);
    const previousYear = getYear(prevDate);

    // Filter data for current and previous months
    const currentMonthOrders = allOrders.filter(o => getMonth(new Date(o.created_at)) === currentMonth && getYear(new Date(o.created_at)) === currentYear);
    const previousMonthOrders = allOrders.filter(o => getMonth(new Date(o.created_at)) === previousMonth && getYear(new Date(o.created_at)) === previousYear);
    
    const currentMonthUsers = allUsers.filter(u => getMonth(new Date(u.created_at)) === currentMonth && getYear(new Date(u.created_at)) === currentYear);
    const previousMonthUsers = allUsers.filter(u => getMonth(new Date(u.created_at)) === previousMonth && getYear(new Date(u.created_at)) === previousYear);

    // Calculate stats
    const currentSales = currentMonthOrders.reduce((sum, order) => sum + order.total, 0);
    const previousSales = previousMonthOrders.reduce((sum, order) => sum + order.total, 0);
    
    const currentNewCustomers = currentMonthUsers.length;
    const previousNewCustomers = previousMonthUsers.length;

    const currentOrdersCount = currentMonthOrders.length;
    const previousOrdersCount = previousMonthOrders.length;
    
    const currentCouponDiscount = currentMonthOrders.reduce((sum, order) => sum + (order.coupon_discount || 0), 0);
    const previousCouponDiscount = previousMonthOrders.reduce((sum, order) => sum + (order.coupon_discount || 0), 0);


    // Sales for last 6 months
    const salesData = Array.from({ length: 6 }).map((_, i) => {
        const date = subMonths(now, 5 - i);
        const month = getMonth(date);
        const year = getYear(date);
        const monthName = format(date, 'MMM', { locale: es });
        
        const total = allOrders
            .filter(o => getMonth(new Date(o.created_at)) === month && getYear(new Date(o.created_at)) === year)
            .reduce((sum, order) => sum + order.total, 0);

        return { name: monthName, total };
    });
    
    // Recent orders
    const recentOrders: RecentOrder[] = [...allOrders]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5)
        .map(order => ({
            id: order.id,
            customer_name: order.customerName,
            total: order.total,
            status: order.status,
        }));
        
    // Recent activity
    const newOrderActivities: Activity[] = [...allOrders]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 3)
        .map(o => ({
            type: 'new_order',
            timestamp: o.created_at,
            entity_id: o.id,
            details: { customer_name: o.customerName }
        }));
        
    const newUserActivities: Activity[] = [...allUsers]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 3)
        .map(u => ({
            type: 'new_user',
            timestamp: u.created_at,
            entity_id: u.id,
            details: { user_name: u.name }
        }));
        
    const recentActivity = [...newOrderActivities, ...newUserActivities]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5);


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
            current: currentOrdersCount,
            change: calculateChange(currentOrdersCount, previousOrdersCount),
        },
         usedCoupons: {
            current: currentCouponDiscount,
            change: calculateChange(currentCouponDiscount, previousCouponDiscount),
        },
        salesData: salesData,
        categorySales: [], // This is complex to mock, returning empty for now
        recentOrders: recentOrders,
        recentActivity: recentActivity,
    };
};
