require('dotenv').config();
const nodemailer = require('nodemailer');
const {securityDB} = require('../Integrations/Database/securityDB');
const { executeQuery } = require('../Integrations/Database/queryExecution');
const logMessage = require('./LogFunctions/consoleLog')
async function handleSendEmail(userEmail, OTP) {
    let connection;

    try {
        // Create the email transport
        let transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        let mailOptions = {
            from: 'Starter Project <scholarspace112@gmail.com>',
            to: `${userEmail}`,
            subject: 'OTP Verification',
            html: `
                
          <html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>OTP Verification</title>
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      font-family: 'Arial', 'Helvetica', 'sans-serif' ;
      color: #111827;
    "
  >
    <div style="padding: 20px 0">
      <div
        style="
          max-width: 680px;
          width: 100%;
          margin: 0 auto;
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 6px 18px rgba(15, 23, 42, 0.06);
          overflow: hidden;
        "
      >
        <!-- Header -->
        <div
          style="
            padding: 20px 28px;
            background: linear-gradient(90deg, #0ea5a4, #3b82f6);
            color: #ffffff;
            border-top-left-radius: 8px;
            border-top-right-radius: 8px;
            text-align: center;
          "
        >
          <h1
            style="
              margin: 0;
              font-size: 20px;
              font-weight: 600;
              letter-spacing: -0.2px;
            "
          >
            One Time Password (OTP) Verification 
          </h1>
        </div>

        <!-- Body -->
        <div
          style="
            padding: 24px 28px;
            line-height: 1.55;
            font-size: 15px;
            color: #111827;
          "
        >
          <p style="margin: 0 0 12px 0">Dear User,</p>
          <p style="margin: 0 0 12px 0">Your OTP for verification is:</p>

          <div style="text-align: center; margin: 16px 0">
            <span
              style="
                background: #f8fafc;
                border: 1px solid #e6eef6;
                padding: 8px 18px;
                border-radius: 6px;
                color: #0f172a;
                font-weight: 900;
                font-size: 40px;
                display: inline-block;
                letter-spacing: 3px;
              "
            >
              ${OTP}
            </span>
          </div>

          <p style="margin: 0 0 12px 0">
            Please use this OTP to complete your login process. This OTP is
            valid for a limited time only.
          </p>
          <p style="margin: 0">
            Thank you,<br /><strong>Ilmversity Support Team</strong>
          </p>
        </div>

        <!-- Footer -->
        <div
          style="
            padding: 12px 28px 16px;
            font-size: 13px;
            color: #6b7280;
            border-top: 1px solid #f1f5f9;
          "
        >
          <p style="margin: 0 0 8px 0">
            If you did not request this OTP, please ignore this email or contact
            support immediately.
          </p>
          <p
            style="
              margin: 0;
              font-size: 15px;
              color: #9ca3af;
              padding-top: 10px;
              text-align: center;
            "
          >
            © <span id="currentYear"></span> Ilmversity. All rights reserved.
          </p>
        </div>
      </div>
    </div>

    <script>
      document.getElementById("currentYear").textContent =
        new Date().getFullYear();
    </script>
  </body>
</html>
            `
        };

        // Send email
        let info = await transporter.sendMail(mailOptions);
        logMessage(mailOptions);

        // // Get the database connection
        connection = await securityDB();

        // Insert email log into the database
        const logQuery = `
            INSERT INTO email_log (recipient_email, subject, content)
            VALUES (?, ?, ?)
        `;

        const logValues = [userEmail, mailOptions.subject, OTP];
        await executeQuery(logQuery, logValues, connection);

    } catch (error) {
        console.error('Error occurred while sending email or logging:', error);
    } 
}

module.exports = handleSendEmail;
