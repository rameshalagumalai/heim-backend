const Sib = require('sib-api-v3-sdk');
require('dotenv').config();

const client = Sib.ApiClient.instance;

const apiKey = client.authentications['api-key'];
apiKey.apiKey = process.env.SIB_API_KEY;

function sendMail (receiver, subject, body) {
    const transEmailApi = new Sib.TransactionalEmailsApi();

    const sender = {
        email: 'heimflag@gmail.com',
        name: 'Heim'
    }

    const receivers = [
        {
            email: receiver
        }
    ]

    transEmailApi
        .sendTransacEmail({
            sender,
            to: receivers,
            subject: subject,
            htmlContent: `<html><head><style>*{color: 'red'}</style></head><body>${body}</body></html>`,
            params: {
                role: 'Frontend'
            }
        })
        .then(() => console.log('Mail sent successfully'))
        .catch(e => {
            console.log(e);
        })
}

module.exports = sendMail;