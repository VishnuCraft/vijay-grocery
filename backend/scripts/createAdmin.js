const bcrypt = require('bcrypt');
const pool = require('../src/config/db');
require('dotenv').config();

const createAdmin = async () => {
    const username = 'admin';
    const password = 'password123'; // Change this if needed

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [existing] = await pool.execute('SELECT * FROM admins WHERE username = ?', [username]);
        if (existing.length > 0) {
            console.log('Admin already exists!');
            process.exit();
        }

        await pool.execute(
            'INSERT INTO admins (username, password) VALUES (?, ?)',
            [username, hashedPassword]
        );

        console.log('-----------------------------------');
        console.log('Admin account created successfully!');
        console.log(`Username: ${username}`);
        console.log(`Password: ${password}`);
        console.log('-----------------------------------');
        process.exit();
    } catch (error) {
        console.error('Error creating admin:', error);
        process.exit(1);
    }
};

createAdmin();
