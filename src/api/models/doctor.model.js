const { run, all, get } = require('../../config/db');

const getAllDoctors = () =>
  all(`SELECT DoctorID as doctorId, DoctorName as doctorName
       FROM   Doctor ORDER BY DoctorID`);

const getDoctorById = (doctorId) =>
  get(`SELECT DoctorID as doctorId FROM Doctor WHERE DoctorID = ?`, [doctorId]);

const insertDoctor = (doctorId, doctorName) =>
  run(`INSERT INTO Doctor (DoctorID, DoctorName) VALUES (?, ?)`, [doctorId, doctorName]);

const insertDoctorSpecialization = (doctorId, specializationCode) => {
  const today = new Date().toISOString().split('T')[0];
  return run(`INSERT INTO DoctorSpecialization (DoctorID, SpecializationCode, SpecializationDate)
              VALUES (?, ?, ?)`, [doctorId, specializationCode, today]);
};

const updateDoctor = (doctorId, doctorName) =>
  run(`UPDATE Doctor SET DoctorName = ? WHERE DoctorID = ?`, [doctorName, doctorId]);

const deleteDoctor = (doctorId) =>
  run(`DELETE FROM Doctor WHERE DoctorID = ?`, [doctorId]);

const deleteDoctorSpecializations = (doctorId) =>
  run(`DELETE FROM DoctorSpecialization WHERE DoctorID = ?`, [doctorId]);

const getDoctorsBySpecializationCode = (specializationCode) =>
  all(`SELECT d.DoctorID   as doctorId,
              d.DoctorName as doctorName
       FROM   Doctor d
       JOIN   DoctorSpecialization ds ON d.DoctorID = ds.DoctorID
       WHERE  ds.SpecializationCode = ?
       ORDER  BY d.DoctorID`, [specializationCode]);

const getDoctorSurgeries = (doctorId) =>
  all(`SELECT SurgeryID as surgeryId, SurgeryDate as surgeryDate
       FROM   Surgery
       WHERE  DoctorID = ?`, [doctorId]);

// Only get upcoming surgeries (today and future dates)
const getDoctorUpcomingSurgeries = (doctorId) => {
  const today = new Date().toISOString().split('T')[0];
  return all(`SELECT SurgeryID as surgeryId, SurgeryDate as surgeryDate
              FROM   Surgery
              WHERE  DoctorID = ?
              AND    SurgeryDate >= ?`, [doctorId, today]);
};

module.exports = {
  getAllDoctors,
  getDoctorById,
  insertDoctor,
  insertDoctorSpecialization,
  updateDoctor,
  deleteDoctor,
  deleteDoctorSpecializations,
  getDoctorsBySpecializationCode,
  getDoctorSurgeries,
  getDoctorUpcomingSurgeries,
};
