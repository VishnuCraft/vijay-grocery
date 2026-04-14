const Razorpay = require('razorpay');
const crypto = require('crypto');
const pool = require('../config/db');
const { sendOrderConfirmationEmail } = require('../utils/emailService');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @desc    Verify Razorpay Payment
// @route   POST /api/orders/verify
// @access  Private
const verifyPayment = async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;

    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generated_signature = hmac.digest('hex');

    if (generated_signature === razorpay_signature) {
        // Payment is verified
        try {
            const [result] = await pool.execute(
                'UPDATE orders SET payment_status = ?, razorpay_payment_id = ?, razorpay_signature = ? WHERE id = ? AND razorpay_order_id = ?',
                ['Completed', razorpay_payment_id, razorpay_signature, order_id, razorpay_order_id]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Order not found or already verified' });
            }

            // [NEW] Clear Cart on Successful Payment
            const [order] = await pool.execute('SELECT user_id FROM orders WHERE id = ?', [order_id]);
            if (order.length > 0) {
                await pool.execute('DELETE FROM carts WHERE user_id = ?', [order[0].user_id]);
            }


            // [NEW] Send Confirmation Email for Online Payment
            try {
                const [orders] = await pool.execute('SELECT * FROM orders WHERE id = ?', [order_id]);
                const [itemsData] = await pool.execute(
                    'SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
                    [order_id]
                );
                const [users] = await pool.execute('SELECT id, name, email FROM users WHERE id = ?', [order[0].user_id]);
                
                if (orders.length > 0 && users.length > 0) {
                    await sendOrderConfirmationEmail(users[0], orders[0], itemsData);
                }
            } catch (emailErr) {
                console.error('Failed to send Online payment email:', emailErr);
            }

            res.json({ message: 'Payment verified successfully' });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Database error' });
        }
    } else {
        res.status(400).json({ message: 'Invalid payment signature' });
    }
};

// @desc    Log Payment Attempt (Failure/Cancel)
// @route   POST /api/orders/log-payment
// @access  Private
const logPaymentAttempt = async (req, res) => {
    const { order_id, status, error_data } = req.body;
    try {
        const note = JSON.stringify({
            timestamp: new Date().toISOString(),
            status,
            error: error_data || 'Payment cancelled by user'
        });

        await pool.execute(
            'UPDATE orders SET payment_status = ?, payment_notes = JSON_ARRAY_APPEND(IFNULL(payment_notes, JSON_ARRAY()), "$", ?) WHERE id = ?',
            [status === 'failed' ? 'Failed' : 'Pending', note, order_id]
        );

        res.json({ message: 'Payment attempt logged' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error logging payment attempt' });
    }
};

module.exports = {
    razorpay,
    verifyPayment,
    logPaymentAttempt
};
