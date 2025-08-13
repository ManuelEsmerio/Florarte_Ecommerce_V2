

import nodemailer from 'nodemailer';
import { renderPasswordResetTemplate } from '../email-templates/password-reset.template';
import { renderOrderConfirmationTemplate } from '../email-templates/order-confirmation.template';
import { renderNewOrderNotificationTemplate } from '../email-templates/new-order-notification.template';
import { renderOrderStatusUpdateTemplate } from '../email-templates/order-status-update.template';
import { renderCouponAssignmentTemplate } from '../email-templates/coupon-assignment.template';
import { Order, OrderStatus } from '../order-data';
import type { Coupon } from '../coupon-data';
import path from 'path';
import fs from 'fs';

const smtpConfig = {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
};

let transporter: nodemailer.Transporter | null = null;

const getTransporter = (): nodemailer.Transporter => {
    if (transporter) {
        return transporter;
    }

    if (!smtpConfig.host || !smtpConfig.port || !smtpConfig.user || !smtpConfig.pass) {
        console.error("SMTP configuration is incomplete. Please check your environment variables.");
        throw new Error(`La configuración SMTP está incompleta. Por favor, revisa tus variables de entorno (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD).`);
    }

    const secureConnection = smtpConfig.port === 465;

    const newTransporter = nodemailer.createTransport({
        host: smtpConfig.host,
        port: smtpConfig.port,
        secure: secureConnection,
        auth: {
            user: smtpConfig.user,
            pass: smtpConfig.pass,
        },
    });
    
    transporter = newTransporter;
    return newTransporter;
}

const ADMIN_EMAIL = "manuel_esmerio@hotmail.com";
const FROM_NAME = "Florería Florarte";
const FROM_EMAIL = `"${FROM_NAME}" <${process.env.SMTP_USER}>`;

// Wrapper function to send email and handle errors without crashing the app
async function sendMailWrapper(mailOptions: nodemailer.SendMailOptions) {
    try {
        const mailer = getTransporter();
        await mailer.sendMail(mailOptions);
    } catch (error) {
        console.error(`[EmailService] Failed to send email to ${mailOptions.to}. Subject: "${mailOptions.subject}"`);
        console.error(error);
        // We don't re-throw the error to prevent crashing the main application flow
    }
}


export const emailService = {
  sendTestEmail: async () => {
    const subject = 'Prueba de Conexión de Correo - Florería Florarte';
    const htmlContent = `
        <h1>¡La conexión funciona!</h1>
        <p>Este es un correo de prueba para verificar que la configuración de tu servidor SMTP es correcta.</p>
        <p>Si recibiste este mensaje, tu aplicación puede enviar correos electrónicos exitosamente.</p>
        <p>Atentamente,<br>Tu Aplicación Florarte</p>
    `;
     await sendMailWrapper({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject,
      html: htmlContent,
    });
  },

  sendPasswordResetEmail: async (userName: string, userEmail: string, token: string) => {
    const subject = 'Recuperación de Contraseña - Florería Florarte';
    const resetUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password?token=${token}`;
    const htmlContent = renderPasswordResetTemplate({ userName, resetUrl });
    const logoPath = path.join(process.cwd(), 'public', 'logo_completo.png');
    
    await sendMailWrapper({
      from: FROM_EMAIL,
      to: userEmail,
      subject,
      html: htmlContent,
      attachments: [{
        filename: 'logo.png',
        path: logoPath,
        cid: 'logo@florarte.com' // Unique CID
      }]
    });
  },

  sendOrderConfirmationToUser: async (userName: string, userEmail: string, order: Order) => {
    const subject = `Confirmación de tu pedido ORD${String(order.id).padStart(4, '0')}`;
    const logoPath = path.join(process.cwd(), 'public', 'logo_completo.png');

    const attachments = [{
        filename: 'logo.png',
        path: logoPath,
        cid: 'logo@florarte.com'
    }];
    
    for (const item of (order.items || [])) {
        try {
            const imageUrl = new URL(item.image, process.env.NEXT_PUBLIC_SITE_URL).pathname;
            const imagePath = path.join(process.cwd(), 'public', imageUrl);

            if (fs.existsSync(imagePath)) {
                attachments.push({
                    filename: `product-${item.product_id}.png`,
                    path: imagePath,
                    cid: `product_${item.product_id}@florarte.com`
                });
            }
        } catch(e) {
            console.warn(`Could not attach image for product ${item.product_id}: ${item.image}`);
        }
    }
    
    const htmlContent = renderOrderConfirmationTemplate({ userName, order });

    await sendMailWrapper({
      from: FROM_EMAIL,
      to: userEmail,
      subject,
      html: htmlContent,
      attachments: attachments,
    });
  },

  sendNewOrderNotificationToAdmin: async (order: Order) => {
    const subject = `¡Nuevo Pedido! ORD${String(order.id).padStart(4, '0')}`;
    const logoPath = path.join(process.cwd(), 'public', 'logo_completo.png');
    
    const attachments = [{
        filename: 'logo.png',
        path: logoPath,
        cid: 'logo@florarte.com'
    }];

    for (const item of (order.items || [])) {
        try {
            const imageUrl = new URL(item.image, process.env.NEXT_PUBLIC_SITE_URL).pathname;
            const imagePath = path.join(process.cwd(), 'public', imageUrl);
            if (fs.existsSync(imagePath)) {
                 attachments.push({
                    filename: `product-${item.product_id}.png`,
                    path: imagePath,
                    cid: `product_${item.product_id}@florarte.com`
                });
            }
        } catch(e) {
             console.warn(`Could not attach image for admin email product ${item.product_id}: ${item.image}`);
        }
    }
    
    const htmlContent = renderNewOrderNotificationTemplate({ order });
    
    await sendMailWrapper({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject,
      html: htmlContent,
      attachments: attachments
    });
  },
  
  sendOrderStatusUpdate: async (userEmail: string, order: Order) => {
    const { customerName, id, status } = order;
    if (status === 'pending') return; // Do not send email for pending status
    
    const subject = `Actualización de tu pedido ORD${String(id).padStart(4, '0')}`;
    const htmlContent = renderOrderStatusUpdateTemplate({ userName: customerName, order, newStatus: status });
    const logoPath = path.join(process.cwd(), 'public', 'logo_completo.png');

     await sendMailWrapper({
      from: FROM_EMAIL,
      to: userEmail,
      subject,
      html: htmlContent,
      attachments: [{
        filename: 'logo.png',
        path: logoPath,
        cid: 'logo@florarte.com'
      }]
    });
  },

  sendCouponAssignment: async (userName: string, userEmail: string, coupon: Coupon) => {
    const subject = `🎁 ¡Un Regalo para Ti! Tienes un nuevo cupón de descuento`;
    const htmlContent = renderCouponAssignmentTemplate({ userName, coupon });
    const logoPath = path.join(process.cwd(), 'public', 'logo_completo.png');
    
    await sendMailWrapper({
        from: FROM_EMAIL,
        to: userEmail,
        subject,
        html: htmlContent,
        attachments: [{
            filename: 'logo.png',
            path: logoPath,
            cid: 'logo@florarte.com'
        }]
    });
  },

  sendContactFormEmail: async (name: string, fromEmail: string, subject: string, message: string) => {
    const emailSubject = `Nuevo mensaje de contacto: ${subject}`;
    const htmlContent = `
        <p>Has recibido un nuevo mensaje desde el formulario de contacto de la web.</p>
        <ul>
            <li><strong>Nombre:</strong> ${name}</li>
            <li><strong>Email:</strong> ${fromEmail}</li>
            <li><strong>Asunto:</strong> ${subject}</li>
        </ul>
        <p><strong>Mensaje:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
    `;
    
     await sendMailWrapper({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      replyTo: fromEmail,
      subject: emailSubject,
      html: htmlContent,
    });
  }
};
