const express = require('express');
const router  = express.Router();

const {
  getSurgeriesToday,
  getSurgeriesByDateParam,
  addSurgery,
  updateSurgery,
  deleteSurgery,
} = require('../controllers/surgery.controller');

router.get   ('/today', getSurgeriesToday);        // GET /api/surgeries/today
router.get   ('/',      getSurgeriesByDateParam);  // GET /api/surgeries?date=2026-03-20
router.post  ('/',      addSurgery);               // POST /api/surgeries
router.put   ('/',      updateSurgery);            // PUT /api/surgeries
router.delete('/',      deleteSurgery);            // DELETE /api/surgeries?surgeryId=5000

module.exports = router;
