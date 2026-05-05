const express = require('express');
const transferController = require('../controllers/transfer.controller');

const router = express.Router();

router.post('/', transferController.transfer);
router.get('/', transferController.getTransactions);
router.get('/:transactionId', transferController.getTransactionStatus);

module.exports = router;