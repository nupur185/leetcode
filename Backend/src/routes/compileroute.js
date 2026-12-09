const express = require('express');
const { runCode } = require('../controllers/compiler');

const router = express.Router();

router.post('/compile', runCode);

module.exports = router;