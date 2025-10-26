const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const userSkillController = require('../controllers/userSkillController');

router.get('/', userSkillController.getAllUserSkills);
router.get('/user/:userid', userSkillController.getSkillsByUser);
router.post('/', auth, userSkillController.createUserSkill);
router.put('/:id', auth, userSkillController.updateUserSkill);
router.delete('/:id', auth, userSkillController.deleteUserSkill);

module.exports = router;
