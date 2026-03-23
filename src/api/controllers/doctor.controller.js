const {
  getAllDoctors,
  getDoctorById,
  insertDoctor,
  insertDoctorSpecialization,
  updateDoctor,
  deleteDoctor,
  deleteDoctorSpecializations,
  getDoctorsBySpecializationCode,
  getDoctorUpcomingSurgeries,
} = require('../models/doctor.model');

const {
  nullifyDoctorForPastSurgeries,
  deleteUpcomingSurgeriesByDoctor,
} = require('../models/surgery.model');

// GET /api/doctors
const getDoctors = async (req, res) => {
  try {
    const doctors = await getAllDoctors();
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch doctors' });
  }
};

// POST /api/doctors
const addDoctor = async (req, res) => {
  const { doctorId, doctorName, specializationCode } = req.body;

  if (!doctorId || !doctorName || !doctorName.trim()) {
    return res.status(400).json({ success: false, message: 'Doctor ID and Name are required' });
  }
  if (!specializationCode) {
    return res.status(400).json({ success: false, message: 'Specialization is required' });
  }

  try {
    const existing = await getDoctorById(doctorId);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Doctor ID already exists' });
    }
    await insertDoctor(doctorId, doctorName.trim());
    await insertDoctorSpecialization(doctorId, specializationCode);
    res.json({ success: true, message: 'Doctor added successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add doctor' });
  }
};

// PUT /api/doctors
const updateDoctorDetails = async (req, res) => {
  const { doctorId, doctorName } = req.body;

  if (!doctorId || !doctorName || !doctorName.trim()) {
    return res.status(400).json({ success: false, message: 'Doctor ID and Name are required' });
  }

  try {
    const existing = await getDoctorById(doctorId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    await updateDoctor(doctorId, doctorName.trim());
    res.json({ success: true, message: 'Doctor updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update doctor' });
  }
};

// DELETE /api/doctors?doctorId=1001
// Past surgeries: DoctorID set to NULL (history preserved)
// Upcoming surgeries: deleted
const deleteDoctorById = async (req, res) => {
  const { doctorId } = req.query;

  if (!doctorId) {
    return res.status(400).json({ success: false, message: 'Doctor ID is required' });
  }

  try {
    const existing = await getDoctorById(doctorId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Count upcoming surgeries for the success message
    const upcomingSurgeries = await getDoctorUpcomingSurgeries(doctorId);

    // Past surgeries — set DoctorID to NULL to preserve history
    await nullifyDoctorForPastSurgeries(doctorId);

    // Upcoming surgeries — delete them as they are no longer valid
    await deleteUpcomingSurgeriesByDoctor(doctorId);

    // Delete specialization links
    await deleteDoctorSpecializations(doctorId);

    // Delete the doctor
    await deleteDoctor(doctorId);

    res.json({
      success: true,
      message: `Doctor deleted successfully. ${upcomingSurgeries.length} upcoming surgery record(s) were also removed. Past surgery history is preserved.`,
    });
  } catch (err) {
    console.error('Delete doctor error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to delete doctor' });
  }
};

// GET /api/doctors/by-specialization?specializationCode=CAR
const getDoctorsBySpecialization = async (req, res) => {
  const { specializationCode } = req.query;

  if (!specializationCode) {
    return res.status(400).json({ success: false, message: 'specializationCode is required' });
  }

  try {
    const doctors = await getDoctorsBySpecializationCode(specializationCode);
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch doctors by specialization' });
  }
};

module.exports = {
  getDoctors,
  addDoctor,
  updateDoctorDetails,
  deleteDoctorById,
  getDoctorsBySpecialization,
};
