const express = require('express');
const router  = express.Router();

const {
  getDoctors,
  addDoctor,
  updateDoctorDetails,
  deleteDoctorById,
  getDoctorsBySpecialization,
} = require('../controllers/doctor.controller');

router.get   ('/',                  getDoctors);
router.post  ('/',                  addDoctor);
router.put   ('/',                  updateDoctorDetails);
router.delete('/',                  deleteDoctorById);
router.get   ('/by-specialization', getDoctorsBySpecialization);

module.exports = router;
