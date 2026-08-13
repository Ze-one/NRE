const express = require('express');
const router = express.Router();

router.get('/me', (req, res) => {
  // mocked user
  res.json({ success: true, data: { id: 1, fullName: 'Jean Marc', email: 'jm@example.com', role: 'trainee', nreAccessStatus: 'active' } });
});

module.exports = router;
