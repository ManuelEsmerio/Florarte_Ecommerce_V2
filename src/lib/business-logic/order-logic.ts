// src/lib/business-logic/order-logic.ts
import { differenceInHours } from 'date-fns';
import { Order, OrderStatus } from '../definitions';

const statusTranslations: { [key in OrderStatus]: string } = {
    'pendiente': 'Pendiente',
    'procesando': 'En Proceso',
    'en_reparto': 'En Reparto',
    'entregado': 'Entregado',
    'cancelado': 'Cancelado',
}

export const getCancellationInfo = (order: Order): { canCancel: boolean; message: string } => {
    const hoursSinceCreation = differenceInHours(new Date(), new Date(order.created_at));

    if (order.status !== 'pendiente') {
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
