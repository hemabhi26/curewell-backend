const express = require('express');
const router  = express.Router();

const { getSpecializations } = require('../controllers/specialization.controller');

router.get('/', getSpecializations);

module.exports = router;
