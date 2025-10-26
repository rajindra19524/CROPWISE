const express = require('express');
const router = express.Router();
const { getAllUsers, updateUser, deleteUser,getUserById } = require('../controllers/userController');
const auth = require('../middleware/authMiddleware');

router.get('/', getAllUsers);
router.put('/:id', auth, updateUser);
router.delete('/:id', auth, deleteUser);
router.get('/:id', getUserById);

module.exports = router;
