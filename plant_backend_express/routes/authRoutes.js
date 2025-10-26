const express = require('express');
const router = express.Router();
const { register, login, registerSeller } = require('../controllers/authController');

router.post('/register', register);
router.post('/register-seller', registerSeller);
router.post('/login', login);

module.exports = router;
