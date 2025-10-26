const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const userTypeController = require('../controllers/userTypeController');

router.get('/', userTypeController.getAllUserTypes);
router.post('/',  userTypeController.createUserType);
router.put('/:id', auth, userTypeController.updateUserType);
router.delete('/:id', auth, userTypeController.deleteUserType);

module.exports = router;
