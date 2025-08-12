const mysql = require("mysql");

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "STRONGPASSWORD",
    database: 'heim',
    charset: 'utf8mb4'
});

const createFollowTableQuery = "CREATE TABLE IF NOT EXISTS follow (follower VARCHAR(30) NOT NULL, following VARCHAR(30) NOT NULL, instance DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP(), UNIQUE(follower, following), FOREIGN KEY(follower) REFERENCES user(id), FOREIGN KEY(following) REFERENCES user(id))";
pool.query(createFollowTableQuery, (err, result) => {
    if (err) {
        console.log(err.message);
    } else {
        console.log("Created follower table");
    }
});

const createLikeTableQuery = "CREATE TABLE IF NOT EXISTS star (user_id VARCHAR(30) NOT NULL, object INT NOT NULL, instance DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP(), UNIQUE(user_id, object), FOREIGN KEY(user_id) REFERENCES user(id), FOREIGN KEY(object) REFERENCES wave(id))";
pool.query(createLikeTableQuery, (err, result) => {
    if (err) {
        console.log(err.message);
    } else {
        console.log("Created star table");
    }
});

const createCommentTableQuery = "CREATE TABLE IF NOT EXISTS comment (id INT NOT NULL AUTO_INCREMENT, user_id VARCHAR(30) NOT NULL, wave_id INT NOT NULL, content VARCHAR(300) NOT NULL, instance DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP(), PRIMARY KEY(id), FOREIGN KEY(user_id) REFERENCES user(id), FOREIGN KEY(wave_id) REFERENCES wave(id))";
pool.query(createCommentTableQuery, (err, result) => {
    if (err) {
        console.log(err.message);
    } else {
        console.log("Created comment table");
    }
});

module.exports = pool;