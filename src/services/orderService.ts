// src/services/orderService.ts
import { orderRepository } from '@/repositories/orderRepository';
import { mapDbOrderToOrder, mapDbOrderItemsToOrderItems } from '@/mappers/orderMapper';
import type { Order, OrderStatus } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';

export const orderService = {
  /**
   * Obtiene todos los pedidos para el panel de administración.
   */
  async getAllOrdersForAdmin(filters: { search: string, status: string[] }): Promise<Order[]> {
    const dbOrders = await orderRepository.findAllForAdmin(filters);
    return dbOrders.map(row => ({
      id: row.id,
      delivery_date: row.delivery_date,
      total: row.total,
      status: row.status,
      customerName: row.customerName,
      customerEmail: row.customerEmail,
    } as Order));
  },
  
  /**
   * Obtiene los detalles completos de un pedido.
   */
  async getOrderDetails(orderId: number): Promise<Order | null> {
    const dbOrder = await orderRepository.findDetailsById(orderId);
    if (!dbOrder) {
      return null;
    }
    
    const dbItems = await orderRepository.findItemsByOrderId(orderId);

    const order = mapDbOrderToOrder(dbOrder);
    order.shippingAddress = dbOrder.shipping_address;
    order.items = mapDbOrderItemsToOrderItems(dbItems);
    order.deliveryDriverName = dbOrder.delivery_driver_name;
    
    return order;
  }
};
