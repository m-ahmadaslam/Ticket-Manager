const authService = require('../services/authService');

exports.register = async (req, res) => {
    try {
        const result = await authService.register(req.body);
        res.status(201).json({
            message: 'User registered successfully',
            ...result
        });
    } catch (error) {
        console.error(error);
        if (error.message === 'All fields are required' || error.message === 'User already exists') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        res.json({
            message: 'Login successful',
            ...result
        });
    } catch (error) {
        console.error(error);
        if (error.message === 'User not found' || error.message === 'Invalid credentials' || error.message === 'All fields are required') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

