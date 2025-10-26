const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const cropController = require('../controllers/cropController');
const multer = require('multer');
const { storage } = require('../config/cloudinary');
const upload = multer({ storage });


router.post('/', auth, upload.fields([{ name: 'images', maxCount: 10 }]), cropController.createCrop);
router.get('/:id', cropController.getCropById);
router.get('/', cropController.getAllCrops);
router.get('/user/:userid', cropController.getCropsByUser);
router.post('/', auth, cropController.createCrop);
router.put('/:id', auth, upload.fields([{ name: 'images', maxCount: 10 }]), cropController.updateCrop);
router.delete('/:id', auth, cropController.deleteCrop);

module.exports = router;
