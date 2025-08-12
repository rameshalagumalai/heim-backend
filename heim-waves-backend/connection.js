const mysql = require("mysql");

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "STRONGPASSWORD",
    database: 'heim',
    charset: 'utf8mb4'
});

const createWaveTableQuery = 'CREATE TABLE IF NOT EXISTS wave (id INT NOT NULL AUTO_INCREMENT, content TEXT NOT NULL, user_id VARCHAR(30) NOT NULL, instance DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP(), PRIMARY KEY(id), FOREIGN KEY(user_id) REFERENCES user(id))';
pool.query(createWaveTableQuery, (err) => {
    if (err) {
        console.log(err.message);
        return;
    }
    console.log('Created wave table');
});

// const createHashTagTableQuery = 'CREATE TABLE IF NOT EXISTS hash_tag (tag VARCHAR(30) NOT NULL, wave_id INT NOT NULL, FOREIGN KEY(wave_id) REFERENCES wave(id))';
// pool.query(createHashTagTableQuery, (err) => {
//     if (err) {
//         console.log(err.message);
//         return;
//     }
//     console.log('Created hash tag table');
// });

module.exports = pool;