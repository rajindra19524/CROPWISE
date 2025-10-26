const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const jobController = require('../controllers/jobController');

router.get('/', jobController.getAllJobs);
router.get('/:id', jobController.getJobById);
router.post('/', auth, jobController.createJob);
router.put('/:id', auth, jobController.updateJob);
router.delete('/:id', auth, jobController.deleteJob);
router.get('/user/:userid', jobController.getJobsByUserId);


module.exports = router;
