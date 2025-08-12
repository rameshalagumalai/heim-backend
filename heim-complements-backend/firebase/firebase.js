const admin = require('firebase-admin');
const { getAuth } = require('firebase-admin/auth');

const serviceAccount = require("./firebase-admin");

const app = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const auth = getAuth(app);

module.exports = { app, auth };
