const express = require('express');
const calculatorController = require('../controllers/calculator.controller');
const formContext = require('../middlewares/form-context');

const router = express.Router();

router.get('/', formContext('calculator'), calculatorController.page);

module.exports = router;
