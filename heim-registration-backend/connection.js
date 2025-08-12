const mysql = require("mysql");

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "STRONGPASSWORD",
    database: 'heim',
    charset: 'utf8mb4'
});

const createRegisteringEmailTableQuery = 'CREATE TABLE IF NOT EXISTS registering_email (email VARCHAR(65) NOT NULL, code MEDIUMINT(6) NOT NULL, verified BOOLEAN NOT NULL DEFAULT FALSE, PRIMARY KEY(email))';
pool.query(createRegisteringEmailTableQuery, (err) => {
    if (err) {
        console.log(err.message);
        return;
    }
    console.log('Created registering_email table');
});

const createUserTableQuery = 'CREATE TABLE IF NOT EXISTS user (id VARCHAR(100) NOT NULL, app_user_id VARCHAR(30) NOT NULL, name VARCHAR(30) NOT NULL, email VARCHAR(65) NOT NULL, date_of_birth DATE NOT NULL, verified BOOLEAN NOT NULL DEFAULT FALSE, intro VARCHAR(500) NOT NULL DEFAULT "", residence VARCHAR(255) NOT NULL DEFAULT "", PRIMARY KEY(id), UNIQUE(app_user_id), UNIQUE(email))';
pool.query(createUserTableQuery, (err) => {
    if (err) {
        console.log(err.message);
        return;
    }
    console.log('Created user table');
});

module.exports = pool;