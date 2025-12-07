const { generateUploadUrl } = require("./generateUploadUrl")
const { retrieveFile } = require("./retrieveFile")
const sendResponse = require("../../SysFunctions/response")
async function fileHandler (req, res, config){
    if (config.upload){
        
        const payload = await generateUploadUrl(req, config.bucket, config.storage)
        return payload;
    }
    else if (config.download){
        return await retrieveFile(req, res);
    }
}

module.exports = fileHandler