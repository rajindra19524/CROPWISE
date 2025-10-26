const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const purchaseController = require('../controllers/purchaseController');

router.get('/', purchaseController.getAllPurchases);
router.get('/user/:userid', purchaseController.getPurchasesByUser);
router.get('/crop/:cropid', purchaseController.getPurchasesByCrop);
router.post('/', auth, purchaseController.createPurchase);
router.put('/:id', auth, purchaseController.updatePurchase);
router.delete('/:id', auth, purchaseController.deletePurchase);

module.exports = router;
