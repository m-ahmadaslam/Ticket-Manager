const authService = require('../services/authService');

exports.register = async (req, res, next) => {
    try {
        const result = await authService.register(req.body);
        res.status(201).json({
            message: 'User registered successfully',
            ...result
        });
    } catch (error) {
        if (error.message === 'All fields are required' || error.message === 'User already exists') {
            res.status(400);
        }
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        res.json({
            message: 'Login successful',
            ...result
        });
    } catch (error) {
        if (error.message === 'User not found' || error.message === 'Invalid credentials' || error.message === 'All fields are required') {
            res.status(400);
        }
        next(error);
    }
};

