const logMessage = require("./Services/SysFunctions/LogFunctions/consoleLog");
const express = require('express');
const { requireAllJSFiles } = require("./Services/SysScripts/ServerScripts/requiringScript");
const apiRoutes = require("./dynamicRoutes.js");
const applyMiddleware = require("./Src/Config/Security/securityConfig");
const path = require('path');
const multer = require('multer');

const fs = require('fs');
const { validateFileToken } = require('./Services/Integrations/FileHandling/validateFileToken');
const sendResponse = require('./Services/SysFunctions/response');
const { projectDB } = require('./Services/Integrations/Database/projectDb');

const app = express();


// const memwatch = require('memwatch-next');

async function initializeApp() {
  try {
    // memwatch.on('leak', (info) => {
    //   console.warn('[MEMWATCH] Possible memory leak detected:', info);
    // });

    // memwatch.on('stats', (stats) => {
    //   console.log('[MEMWATCH] Memory stats:', stats);
    // });

    // Periodically log memory stats every 1 minute
    // setInterval(() => {
    //   if (global.gc) global.gc(); // optional, triggers garbage collection for more accurate stats
    //   const memUsage = process.memoryUsage();
    //   console.log('[MEMWATCH] Process memory usage:', memUsage);
    // }, 60 * 1000);

    // --- Existing server setup ---
    const baseDirObjects = path.join(__dirname, '/Src/Apis');
    if (!fs.existsSync(baseDirObjects)) {
      fs.mkdirSync(baseDirObjects, { recursive: true });
    }

    applyMiddleware(app);
    requireAllJSFiles(baseDirObjects);

    const port = process.env.PORT || 3000;

    const storage = multer.diskStorage({
      destination: function (req, file, cb) {
        const uploadPath = path.join(__dirname, 'Uploads');
        fs.mkdirSync(uploadPath, { recursive: true });
        cb(null, uploadPath);
      },
      filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
      }
    });
    const upload = multer({ storage });

    app.post('/upload', validateFileToken, upload.single('file'), async (req, res) => {
      if (!req.file) {
        sendResponse(res, 400, 'No File Uploaded');
        return;
      }

      const { originalname, mimetype, size, path: filePath } = req.file;
      const attachmentId = req.attachmentId;

      if (!attachmentId) {
        sendResponse(res, 400, 'Missing attachment ID');
        return;
      }

      const fileExtension = path.extname(originalname);
      const timestamp = Date.now();
      const newFileName = `${attachmentId}-${timestamp}${fileExtension}`;
      const connection = await projectDB();
      connection.connect((dbErr) => {
        if (dbErr) {
          sendResponse(res, 500, 'Database Connection Error');
          return;
        }

        const updateSql = `UPDATE attachments 
                             SET attachment_name = ?, 
                                 attachment_type = ?, 
                                 attachment_size = ?, 
                                 attachment_link = ?
                             WHERE attachment_id = ?`;
        const values = [newFileName, mimetype, size, filePath, attachmentId];

        connection.query(updateSql, values, (updateErr, updateResults) => {
          connection.release();
          if (updateErr) {
            sendResponse(res, 400, 'Failed To Upload Attachment Metadata');
            return;
          }
          sendResponse(res, 200, 'File uploaded and metadata updated successfully', { fileName: newFileName, attachment_id: attachmentId });
        });
      });
    });

    app.use('', apiRoutes());

    app.listen(port, () => {
      logMessage([`Server is running on port ${port}`]);
      //initializeAutoRenewal();
    });
  } catch (error) {
    console.error('Error during initialization:', error);
    process.exit(1);
  }
}


process.on('uncaughtException', async (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', async (reason, promise) => {
  console.error('Unhandled Rejection:', reason);
  process.exit(1);
});

initializeApp();