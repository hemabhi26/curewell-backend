const {
  getSurgeriesByDate,
  getSurgeryById,
  getMaxSurgeryId,
  insertSurgery,
  updateSurgeryTime,
  deleteSurgeryById,
} = require('../models/surgery.model');

const { all } = require('../../config/db');

// GET /api/surgeries/today
const getSurgeriesToday = async (req, res) => {
  try {
    const today     = new Date().toISOString().split('T')[0];
    const surgeries = await getSurgeriesByDate(today);
    res.json(surgeries);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch surgeries' });
  }
};

// GET /api/surgeries?date=2026-03-20
const getSurgeriesByDateParam = async (req, res) => {
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({ success: false, message: 'Date is required. Format: YYYY-MM-DD' });
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(date)) {
    return res.status(400).json({ success: false, message: 'Invalid date format. Use YYYY-MM-DD e.g. 2026-03-20' });
  }

  try {
    const surgeries = await getSurgeriesByDate(date);
    res.json(surgeries);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch surgeries' });
  }
};

// POST /api/surgeries
const addSurgery = async (req, res) => {
  const { doctorId, surgeryDate, startTime, endTime, surgeryCategory } = req.body;

  if (!doctorId || !surgeryDate || startTime === undefined || endTime === undefined || !surgeryCategory) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  if (parseInt(startTime) >= parseInt(endTime)) {
    return res.status(400).json({ success: false, message: 'Start time must be less than end time' });
  }

  try {
    // Fetch doctor name from Doctor table to store in Surgery
    const doctorRows = await all(`SELECT DoctorName FROM Doctor WHERE DoctorID = ?`, [doctorId]);
    if (!doctorRows || doctorRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    const doctorName = doctorRows[0].DoctorName;

    const result = await getMaxSurgeryId();
    const newId  = result.maxId ? result.maxId + 1 : 5000;

    await insertSurgery(newId, doctorId, doctorName, surgeryDate, parseInt(startTime), parseInt(endTime), surgeryCategory);
    res.json({ success: true, message: 'Surgery added successfully', surgeryId: newId });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add surgery' });
  }
};

// PUT /api/surgeries
const updateSurgery = async (req, res) => {
  const { surgeryId, startTime, endTime } = req.body;

  if (surgeryId === undefined || startTime === undefined || endTime === undefined) {
    return res.status(400).json({ success: false, message: 'surgeryId, startTime and endTime are required' });
  }

  if (parseInt(startTime) >= parseInt(endTime)) {
    return res.status(400).json({ success: false, message: 'Start time must be less than end time' });
  }

  try {
    const existing = await getSurgeryById(surgeryId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Surgery not found' });
    }
    await updateSurgeryTime(surgeryId, parseInt(startTime), parseInt(endTime));
    res.json({ success: true, message: 'Surgery updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update surgery' });
  }
};

// DELETE /api/surgeries?surgeryId=5000
const deleteSurgery = async (req, res) => {
  const { surgeryId } = req.query;

  if (!surgeryId) {
    return res.status(400).json({ success: false, message: 'Surgery ID is required' });
  }

  try {
    const existing = await getSurgeryById(surgeryId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Surgery not found' });
    }
    await deleteSurgeryById(surgeryId);
    res.json({ success: true, message: 'Surgery deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete surgery' });
  }
};

module.exports = { getSurgeriesToday, getSurgeriesByDateParam, addSurgery, updateSurgery, deleteSurgery };
