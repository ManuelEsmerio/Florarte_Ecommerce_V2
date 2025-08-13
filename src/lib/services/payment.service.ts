
import db from '../db';
import type { Order } from '../order-data';

interface PaymentData {
  orderId: number;
  provider: 'stripe' | 'paypal' | 'credit-card' | 'oxxo' | 'spei';
  transactionId: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
}

interface RefundData {
  orderId: number;
  paymentId: number;
  provider: 'stripe' | 'paypal' | 'credit-card' | 'oxxo' | 'spei';
  providerRefundId: string;
  amount: number;
  reason: string;
  status: 'pending' | 'completed' | 'failed';
}

export const paymentService = {
  recordPayment: async ({ orderId, provider, transactionId, amount, status }: PaymentData, connection: any): Promise<number> => {
    const query = `
      INSERT INTO payments (order_id, provider, transaction_id, amount, status)
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await connection.query(query, [orderId, provider, transactionId, amount, status]);
    return (result as any).insertId;
  },

  createRefund: async (connection: any, { orderId, paymentId, provider, providerRefundId, amount, reason, status }: RefundData): Promise<number> => {
    const query = `
      INSERT INTO refunds (order_id, payment_id, provider, provider_refund_id, amount, reason, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await connection.query(query, [orderId, paymentId, provider, providerRefundId, amount, reason, status]);
    return (result as any).insertId;
  }
};
