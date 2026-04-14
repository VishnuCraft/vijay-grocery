const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_PORT == 465, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

const sendOrderConfirmationEmail = async (user, order, items) => {
    const itemsHtml = items.map(item => `
        <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">
                <div style="font-weight: 600; color: #333;">${item.name}</div>
                <div style="font-size: 12px; color: #666;">Qty: ${item.quantity}</div>
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right; color: #333;">
                ₹${Number(item.price || 0).toFixed(2)}
            </td>
        </tr>
    `).join('');

    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <style>
            body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f9f9f9; }
            .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
            .header { background: linear-gradient(135deg, #4CAF50, #45a049); padding: 40px 20px; text-align: center; color: white; }
            .header h1 { margin: 0; font-size: 24px; font-weight: 700; }
            .content { padding: 30px; }
            .order-info { background: #f8fdf8; border-radius: 8px; padding: 20px; margin-bottom: 25px; border: 1px solid #eef7ee; }
            .items-table { width: 100%; border-collapse: collapse; margin-bottom: 25px; }
            .total-row { font-size: 18px; font-weight: 700; color: #2e7d32; }
            .footer { background: #f4f4f4; padding: 20px; text-align: center; font-size: 12px; color: #888; }
            .button { display: inline-block; padding: 12px 25px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; margin-top: 20px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Order Confirmed!</h1>
                <p>Thank you for shopping with FindOnRent</p>
            </div>
            <div class="content">
                <p>Hi ${user.name},</p>
                <p>Your order has been placed successfully. Here's your order summary:</p>
                
                <div class="order-info">
                    <strong>Order ID:</strong> #${order.id || order}<br>
                    <strong>Payment Method:</strong> ${order.payment_method || 'N/A'}<br>
                    <strong>Delivery Address:</strong> ${order.address}
                </div>

                <table class="items-table">
                    <thead>
                        <tr style="background: #fdfdfd;">
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #eee;">Product</th>
                            <th style="padding: 12px; text-align: right; border-bottom: 2px solid #eee;">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHtml}
                        <tr>
                            <td style="padding: 20px 12px 12px; text-align: right; font-weight: 600;">Discount:</td>
                            <td style="padding: 20px 12px 12px; text-align: right;">-₹${Number(order.discount_amount || 0).toFixed(2)}</td>
                        </tr>
                        <tr class="total-row">
                            <td style="padding: 12px; text-align: right;">Total Paid:</td>
                            <td style="padding: 12px; text-align: right;">₹${Number(order.total_price || 0).toFixed(2)}</td>
                        </tr>
                    </tbody>
                </table>

                <p style="text-align: center;">
                    <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/my-orders" class="button">Track Your Order</a>
                </p>

                <p>If you have any questions, feel free to reply to this email.</p>
            </div>
            <div class="footer">
                &copy; ${new Date().getFullYear()} FindOnRent. All rights reserved.<br>
                wdodeveloperteam@gmail.com
            </div>
        </div>
    </body>
    </html>
    `;

    const mailOptions = {
        from: process.env.SMTP_FROM,
        to: user.email,
        cc: 'wdoiosdeveloper@gmail.com',
        subject: `Order Confirmation - #${order.id || order}`,
        html: htmlContent,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: ' + info.response);
        return info;
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
};

module.exports = { sendOrderConfirmationEmail };
