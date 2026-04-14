require('dotenv').config();
const { sendOrderConfirmationEmail } = require('./src/utils/emailService');

const testEmail = async () => {
    const user = {
        name: 'Test CC User',
        email: 'wdodeveloperteam@gmail.com'
    };

    const order = {
        id: 'TEST_CC_123',
        payment_method: 'Online',
        address: '456 Test Lane',
        total_price: "1200.50", // Testing string input for TypeError fix
        discount_amount: 50
    };

    const items = [
        { name: 'Test Item', quantity: 1, price: "1200.50" } // Testing string input
    ];

    try {
        console.log('Sending test email with CC...');
        await sendOrderConfirmationEmail(user, order, items);
        console.log('Test email with CC sent successfully!');
    } catch (error) {
        console.error('Test email failed:', error);
    }
};

testEmail();
