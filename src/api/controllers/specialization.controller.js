const { getAllSpecializations } = require('../models/specialization.model');

// GET /api/specializations
const getSpecializations = async (req, res) => {
  try {
    const specializations = await getAllSpecializations();
    res.json(specializations);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch specializations' });
  }
};

module.exports = { getSpecializations };
