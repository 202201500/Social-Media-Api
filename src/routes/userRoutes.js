const express      = require('express');
const { USERS }    = require('../models/users');

const router = express.Router();

router.get('/', (_req, res) => {
  res.json({ success: true, data: USERS });
});

module.exports = router;
