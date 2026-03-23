const { all } = require('../../config/db');

const getAllSpecializations = () =>
  all(`SELECT SpecializationCode as specializationCode,
              SpecializationName as specializationName
       FROM   Specialization
       ORDER  BY SpecializationName`);

module.exports = { getAllSpecializations };
