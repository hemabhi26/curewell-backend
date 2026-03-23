const { run, all, get } = require('../../config/db');

const getSurgeriesByDate = (date) =>
  all(`SELECT SurgeryID       as surgeryId,
              DoctorID        as doctorId,
              DoctorName      as doctorName,
              SurgeryDate     as surgeryDate,
              StartTime       as startTime,
              EndTime         as endTime,
              SurgeryCategory as surgeryCategory
       FROM   Surgery
       WHERE  SurgeryDate = ?
       ORDER  BY StartTime`, [date]);

const getSurgeryById = (surgeryId) =>
  get(`SELECT SurgeryID as surgeryId FROM Surgery WHERE SurgeryID = ?`, [surgeryId]);

const getMaxSurgeryId = () =>
  get(`SELECT MAX(SurgeryID) as maxId FROM Surgery`);

const getDoctorAllSurgeries = (doctorId) =>
  all(`SELECT SurgeryID as surgeryId FROM Surgery WHERE DoctorID = ?`, [doctorId]);

// Includes doctorName so it is stored permanently in Surgery table
const insertSurgery = (surgeryId, doctorId, doctorName, surgeryDate, startTime, endTime, surgeryCategory) =>
  run(`INSERT INTO Surgery (SurgeryID, DoctorID, DoctorName, SurgeryDate, StartTime, EndTime, SurgeryCategory)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [surgeryId, doctorId, doctorName, surgeryDate, startTime, endTime, surgeryCategory]);

const updateSurgeryTime = (surgeryId, startTime, endTime) =>
  run(`UPDATE Surgery SET StartTime = ?, EndTime = ? WHERE SurgeryID = ?`,
      [startTime, endTime, surgeryId]);

const deleteSurgeryById = (surgeryId) =>
  run(`DELETE FROM Surgery WHERE SurgeryID = ?`, [surgeryId]);

// Set DoctorID to NULL for past surgeries — name stays, FK removed
const nullifyDoctorForPastSurgeries = (doctorId) => {
  const today = new Date().toISOString().split('T')[0];
  return run(`UPDATE Surgery SET DoctorID = NULL
              WHERE DoctorID = ? AND SurgeryDate < ?`, [doctorId, today]);
};

// Delete only upcoming surgeries (today + future)
const deleteUpcomingSurgeriesByDoctor = (doctorId) => {
  const today = new Date().toISOString().split('T')[0];
  return run(`DELETE FROM Surgery
              WHERE DoctorID = ? AND SurgeryDate >= ?`, [doctorId, today]);
};

module.exports = {
  getSurgeriesByDate,
  getSurgeryById,
  getMaxSurgeryId,
  getDoctorAllSurgeries,
  insertSurgery,
  updateSurgeryTime,
  deleteSurgeryById,
  nullifyDoctorForPastSurgeries,
  deleteUpcomingSurgeriesByDoctor,
};
