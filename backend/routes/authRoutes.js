const express = require('express');
const router = express.Router();


const { registerValidation, loginValidation } = require('../middleware/validator');
const authController = require('../controllers/authController');

// register route
router.post('/register', registerValidation, authController.register);

// login route
router.post('/login', loginValidation, authController.login);


module.exports = router;


