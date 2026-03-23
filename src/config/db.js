const sqlite3 = require('sqlite3').verbose();
const path    = require('path');

const DB_PATH = path.join(__dirname, '..', '..', 'curewell.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    createTablesAndSeed();
  }
});

const run = (sql, params = []) =>
  new Promise((resolve, reject) =>
    db.run(sql, params, function (err) {
      err ? reject(err) : resolve(this);
    })
  );

const all = (sql, params = []) =>
  new Promise((resolve, reject) =>
    db.all(sql, params, (err, rows) => {
      err ? reject(err) : resolve(rows);
    })
  );

const get = (sql, params = []) =>
  new Promise((resolve, reject) =>
    db.get(sql, params, (err, row) => {
      err ? reject(err) : resolve(row);
    })
  );

async function createTablesAndSeed() {
  try {
    await run(`PRAGMA foreign_keys = ON`);

    await run(`
      CREATE TABLE IF NOT EXISTS Doctor (
        DoctorID   INTEGER PRIMARY KEY,
        DoctorName TEXT    NOT NULL
      )
    `);

    await run(`
      CREATE TABLE IF NOT EXISTS Specialization (
        SpecializationCode TEXT PRIMARY KEY,
        SpecializationName TEXT NOT NULL
      )
    `);

    await run(`
      CREATE TABLE IF NOT EXISTS DoctorSpecialization (
        DoctorID           INTEGER NOT NULL,
        SpecializationCode TEXT    NOT NULL,
        SpecializationDate TEXT    NOT NULL,
        PRIMARY KEY (DoctorID, SpecializationCode),
        FOREIGN KEY (DoctorID)           REFERENCES Doctor(DoctorID),
        FOREIGN KEY (SpecializationCode) REFERENCES Specialization(SpecializationCode)
      )
    `);

    await run(`
      CREATE TABLE IF NOT EXISTS Surgery (
        SurgeryID       INTEGER PRIMARY KEY,
        DoctorID        INTEGER,
        DoctorName      TEXT,
        SurgeryDate     TEXT    NOT NULL,
        StartTime       REAL    NOT NULL,
        EndTime         REAL    NOT NULL,
        SurgeryCategory TEXT    NOT NULL,
        FOREIGN KEY (DoctorID)        REFERENCES Doctor(DoctorID),
        FOREIGN KEY (SurgeryCategory) REFERENCES Specialization(SpecializationCode)
      )
    `);

    const doctorCount = await get(`SELECT COUNT(*) as c FROM Doctor`);
    if (doctorCount.c === 0) {
      await run(`INSERT INTO Doctor VALUES (1001, 'Albert')`);
      await run(`INSERT INTO Doctor VALUES (1002, 'Olivia')`);
      await run(`INSERT INTO Doctor VALUES (1003, 'Susan')`);
    }

    const specCount = await get(`SELECT COUNT(*) as c FROM Specialization`);
    if (specCount.c === 0) {
      await run(`INSERT INTO Specialization VALUES ('GYN', 'Gynecologist')`);
      await run(`INSERT INTO Specialization VALUES ('CAR', 'Cardiologist')`);
      await run(`INSERT INTO Specialization VALUES ('ANE', 'Anesthesiologist')`);
    }

    const dsCount = await get(`SELECT COUNT(*) as c FROM DoctorSpecialization`);
    if (dsCount.c === 0) {
      await run(`INSERT INTO DoctorSpecialization VALUES (1001, 'ANE', '2010-01-01')`);
      await run(`INSERT INTO DoctorSpecialization VALUES (1002, 'CAR', '2010-01-01')`);
      await run(`INSERT INTO DoctorSpecialization VALUES (1003, 'CAR', '2010-01-01')`);
    }

    const surgeryCount = await get(`SELECT COUNT(*) as c FROM Surgery`);
    if (surgeryCount.c === 0) {
      const today = new Date().toISOString().split('T')[0];
      await run(`INSERT INTO Surgery VALUES (5000, 1001, 'Albert', '${today}', 540, 840, 'ANE')`);
      await run(`INSERT INTO Surgery VALUES (5001, 1002, 'Olivia', '${today}', 600, 960, 'CAR')`);
    }

    console.log('Database ready.');
  } catch (err) {
    console.error('DB init error:', err.message);
  }
}

module.exports = { run, all, get };
