const { executeQuery } = require("../Database/queryExecution");
const jwt = require("jsonwebtoken");
const path = require("path");
const fs = require("fs");
const SECRET_KEY = process.env.SECRET_KEY || "FILESECRET";

async function retrieveFile(req, res) {
    try {
        let attachmentId;
        const token = req.query.token;
        if (!token) {
            attachmentId = req.body.attachmentId || req.query.attachmentId;
        }
        else{
            const decoded = await new Promise((resolve, reject) => {
                jwt.verify(token, SECRET_KEY, (err, decoded) => {
                    if (err) reject(new Error("Invalid or expired token"));
                    else resolve(decoded);
                });
            });

            ({ attachmentId } = decoded);
        }

        if (!attachmentId){
            res.status(400).json({ error : "No Attachment Id / Token Provided"})
        }

        // Retrieve file path from database
        const sql = "SELECT attachment_link FROM attachments WHERE attachment_id = ?";
        const results = await executeQuery(sql, [attachmentId]);

        if (!results.length || !results[0].attachment_link) {
            return res.status(404).json({ error: "Attachment not found or file unavailable" });
        }

        const filePath = path.resolve("uploads", results[0].attachment_link); // Convert to absolute path

        // Check if file exists before sending
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: "File not found on server" });
        }
        
        res.setHeader("Content-Type", "image/png");
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
        res.sendFile(filePath);
        throw new Error("X")

    } catch (error) {
        throw error;
        return res.status(500).json({ error: error.message });
    }
}
module.exports = { retrieveFile };