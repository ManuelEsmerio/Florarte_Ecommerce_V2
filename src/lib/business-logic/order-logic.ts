

import { differenceInHours } from 'date-fns';
import { Order, OrderStatus } from '../order-data';

const statusTranslations: { [key in OrderStatus]: string } = {
    'pending': 'Pendiente',
    'processing': 'En Proceso',
    'shipped': 'En Reparto',
    'delivered': 'Entregado',
    'cancelled': 'Cancelado',
}

export const getCancellationInfo = (order: Order): { canCancel: boolean; message: string } => {
    const hoursSinceCreation = differenceInHours(new Date(), new Date(order.created_at));

    if (order.status !== 'pending') {
        return { 
            canCancel: false, 
            message: `El pedido ya no se puede cancelar porque su estado es "${statusTranslations[order.status]}".`
        };
    }
    
    if (hoursSinceCreation > 24) {
         return { 
            canCancel: false, 
            message: `El pedido ya no se puede cancelar porque han pasado más de 24 horas desde su creación.`
        };
    }

    return { 
        canCancel: true, 
        message: 'Se aplicará un reembolso completo (100%) a tu método de pago original. ¿Deseas continuar?' 
    };
};
