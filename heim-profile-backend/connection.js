const mysql = require("mysql");

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "STRONGPASSWORD",
    database: 'heim',
    charset: 'utf8mb4'
});

const createNotificationTableQuery = 'CREATE TABLE IF NOT EXISTS notification (from_user VARCHAR(30) NOT NULL, to_user VARCHAR(30) NOT NULL, instance DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP(), type TINYINT NOT NULL, wave INT, viewed BOOLEAN NOT NULL DEFAULT FALSE, FOREIGN KEY(from_user) REFERENCES user(id), FOREIGN KEY(to_user) REFERENCES user(id), FOREIGN KEY(wave) REFERENCES wave(id))';
pool.query(createNotificationTableQuery, (err) => {
    if (err) {
        console.log(err.message);
        return;
    }
    console.log('Created notification table');
});

module.exports = pool;