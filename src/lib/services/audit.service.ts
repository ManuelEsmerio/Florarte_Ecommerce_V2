
import db from '../db';

interface AuditLogData {
    userId: number;
    action: string;
    entityType: 'PRODUCT' | 'USER' | 'ORDER' | 'COUPON' | 'LOGIN_SUCCESS';
    entityId: string;
    details?: object | string;
}

export const auditService = {
  logAction: async ({ userId, action, entityType, entityId, details }: AuditLogData): Promise<void> => {
    try {
        const detailsString = details ? (typeof details === 'string' ? details : JSON.stringify(details)) : null;
        const query = 'INSERT INTO audit_log (user_id, action_type, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?)';
        await db.query(query, [userId, action, entityType, entityId, detailsString]);
    } catch (error) {
        console.error('Failed to log audit action:', error);
        // We typically don't want to throw an error here to not interrupt the main operation.
        // In a production environment, this might log to a separate monitoring service.
    }
  }
};
