const pool = require('../config/db');
const { razorpay } = require('./paymentController');
const { sendOrderConfirmationEmail } = require('../utils/emailService');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
    const { order_id, address, payment_method, total_price, items, coupon_code, discount_amount, latitude, longitude } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ message: 'No order items' });
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        let orderId = order_id;

        if (orderId) {
            // Update existing order (Retry scenario)
            await connection.execute(
                'UPDATE orders SET total_price = ?, address = ?, payment_method = ?, coupon_code = ?, discount_amount = ?, latitude = ?, longitude = ? WHERE id = ?',
                [total_price, address, payment_method, coupon_code || null, discount_amount || 0, latitude || null, longitude || null, orderId]
            );
        } else {
            // 1. Create Order
            const [orderResult] = await connection.execute(
                'INSERT INTO orders (user_id, total_price, address, payment_method, coupon_code, discount_amount, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [req.user.id, total_price, address, payment_method, coupon_code || null, discount_amount || 0, latitude || null, longitude || null]
            );
            orderId = orderResult.insertId;

            // 2. Create Order Items (Only for new orders)
            for (const item of items) {
                const pid = item.product_id;
                const vid = item.variation_id || null;
                const qty = item.quantity || 1;
                const prc = item.price || 0;

                await connection.execute(
                    'INSERT INTO order_items (order_id, product_id, variation_id, quantity, price) VALUES (?, ?, ?, ?, ?)',
                    [orderId, pid, vid, qty, prc]
                );
                
                // Decrease stock
                if (item.variation_id) {
                    await connection.execute(
                        'UPDATE product_variations SET stock = stock - ? WHERE id = ?',
                        [item.quantity, item.variation_id]
                    );
                } else {
                    await connection.execute(
                        'UPDATE products SET stock = stock - ? WHERE id = ?',
                        [item.quantity, item.product_id]
                    );
                }
            }
        }

        let razorpayOrder = null;
        if (payment_method === 'Online') {
            const options = {
                amount: Math.round(total_price * 100), // amount in the smallest currency unit
                currency: "INR",
                receipt: `order_rcptid_${orderId}`
            };
            razorpayOrder = await razorpay.orders.create(options);
            
            // Save razorpay_order_id
            await connection.execute(
                'UPDATE orders SET razorpay_order_id = ? WHERE id = ?',
                [razorpayOrder.id, orderId]
            );
        }

        // 3. Clear Cart (Only if COD, for Online we clear after verification)
        if (payment_method === 'COD') {
            await connection.execute('DELETE FROM carts WHERE user_id = ?', [req.user.id]);
        }


        await connection.commit();

        // 4. Send Confirmation Email for COD
        if (payment_method === 'COD') {
            try {
                // Fetch full order details for the email
                const [orders] = await connection.execute('SELECT * FROM orders WHERE id = ?', [orderId]);
                const [itemsData] = await connection.execute(
                    'SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
                    [orderId]
                );
                if (orders.length > 0) {
                    await sendOrderConfirmationEmail(req.user, orders[0], itemsData);
                }
            } catch (emailErr) {
                console.error('Failed to send COD email:', emailErr);
                // Don't fail the request if email fails
            }
        }

        res.status(201).json({ 
            message: 'Order created successfully', 
            orderId,
            razorpayOrder: razorpayOrder
        });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Server error during checkout' });
    } finally {
        connection.release();
    }
};

// @desc    Get user orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
    const { id } = req.params;
    try {
        const [orders] = await pool.execute('SELECT * FROM orders WHERE id = ?', [id]);
        if (orders.length === 0) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        const order = orders[0];
        
        // Check if user is owner or admin
        // if (order.user_id !== req.user.id && !req.admin) {
        //     return res.status(403).json({ message: 'Not authorized' });
        // }

        const [items] = await pool.execute(
            'SELECT oi.*, p.name, p.image FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
            [id]
        );
        
        res.json({ ...order, items });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all orders (Admin Only)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT o.*, u.name as user_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC'
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update order status (Admin Only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
    const { status } = req.body;
    const { id } = req.params;

    try {
        await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
        res.json({ message: 'Order status updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { createOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus };
