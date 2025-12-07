const logMessage = require("../SysFunctions/LogFunctions/consoleLog");

const validateToken = require("./TokenValidation/validateToken");
const permissionChecker = require("./PermissionCheck/permissionChecker");
const validateParametersMiddleware = require("./ParameterValidation/validateParamatersMiddleware");
const otpVerif = require("../SysFunctions/otpVerif");
const queryResolver = require("./QueryResolver/queryResolver");
const handleVersionChecking = require("./VersionCheck/versionChecker");
const handleEncryption = require("./PlatformCheck/platformEncryption");
const LogError = require("../Integrations/Database/Errorlog");
const sendResponse = require("../SysFunctions/response");
const { encryptObject } = require("../SysFunctions/Encryption/aes");
const apiObjectGenerator = require("../../Src/HelperFunctions/ApiObjectsGenerator");
const fileHandler = require("../Integrations/FileHandling/fileHandler");
const { getPlatformConfig } = require("./PlatformCheck/platformHandler");
const generateToken = require("../SysFunctions/jwtUtils");
const { selectFilter } = require("../../Src/HelperFunctions/PreProcessingFunctions/selectFilter");
const { deepMerge } = require("../SysFunctions/deepObjectCopy");


const path = require("path")
const fs = require("fs")
async function execReqProcessFuncs(req, res, decryptedPayload, { config, data, response }) {
    try {
        const reqProcessFuncs = [selectFilter];
        for (const func of reqProcessFuncs) {
            await func(req, decryptedPayload);
        }
    } catch (error) {
        throw new Error("execReqProcessFuncs")
        return
    }
}

function getApiObject(req) {
    try {
        const requestedPath = req.path.replace("/api/", "");
        const pathParts = requestedPath.split("/");
        logMessage(["RECEIVED HIT ON:", req.path]);

        const objectName =
            pathParts.length >= 2
                ? pathParts
                    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                    .reduce((acc, curr, index) => {
                        if (index === 0) return acc;
                        return acc + curr;
                    }, pathParts[0].charAt(0).toUpperCase() + pathParts[0].slice(1)) +
                "_object"
                : "InvalidPath";

        return global[objectName];
    } catch (error) {
        console.error("getApiObject failed:", error);
        return
    }
}

async function getApiObjectHandler(req, res, decryptedPayload, apiObject, payload) {
    try {
        const resolved = getApiObject(req);
        if (!resolved) {
            await LogError(res, 404, "API Object Resolver", "API Object not found", "E50");
            throw new Error("API Object not found");
        }

        const templateName = resolved.templateName || null;

        logMessage(["Resolved API Object:", templateName]);

        const globalTemplate =
            templateName && global[templateName] && typeof global[templateName] === "object"
                ? global[templateName]
                : {};

        logMessage(["Global Objects Available:",
            templateName ? Object.keys(globalTemplate) : "No template name"]);

        const merged = deepMerge(globalTemplate, resolved);

        logMessage(["Merged API Object:", Object.keys(merged)]);

        Object.assign(apiObject, merged);

        logMessage(["Final API Object in Handler:", Object.keys(apiObject)]);

    } catch (error) {
        throw new Error("getApiObjectHandler");
    }
}
async function handleVersionCheckingHandler(req, res, decryptedPayload, apiObject, payload) {
    try {
        const { platform, data, response: resp, config } = await handleVersionChecking(req, apiObject);
        logMessage(["Version Check Completed:", platform, data, resp, config]);
        Object.keys(apiObject).forEach(key => delete apiObject[key]);
        Object.assign(apiObject, { platform, data, response: resp, config });
    } catch (error) {
        throw new Error("handleVersionCheckingHandler")
        return
    }
}

async function platformConfigHandler(req, res, decryptedPayload, apiObject, payload) {
    try {
        const platform = apiObject?.platform;
        const platformConfig = platform
            ? getPlatformConfig(platform, decryptedPayload.PlatformName, req.ip)
            : apiObject.config;

        if (!platformConfig) {
            await LogError(res, 400, "Platform Validator", "Unsupported platform", "E51");
            throw new Error("Unsupported platform");
        }

        apiObject.config = platformConfig;
    } catch (error) {
        throw new Error("platformConfigHandler")
        return
    }
}

async function apiGeneratorHandler(req, res, decryptedPayload, apiObject, payload) {
    try {
        if (apiObject.data?.apiInfo?.utilityFunctions?.crudFunction === "crudApiGenerator") {
            const generated = await apiObjectGenerator(apiObject.config, apiObject.data, apiObject.response, req);
            Object.assign(apiObject, generated);
        }
    } catch (error) {
        throw new Error("apiGeneratorHandler")
        return
    }
}

async function encryptionHandler(req, res, decryptedPayload, apiObject, payload) {
    try {
        if (apiObject.config?.communication?.encryption) {
            const { newPayload, encryptionKey, PlatformName, PlatformVersion } =
                await handleEncryption(req, apiObject);

            Object.assign(decryptedPayload, newPayload, { encryptionKey, PlatformName, PlatformVersion });
        }
        else{
            Object.assign(decryptedPayload, req.body || {});
        }
    } catch (error) {
        throw new Error("encryptionHandler")
        return
    }
}

async function requestMethodValidator(req, res, decryptedPayload, apiObject, payload) {
    try {
        if (req.method !== apiObject.data?.requestMetaData?.requestMethod) {
            await LogError(res, 405, "Req Method Resolver", "Incorrect Request Method", "E52");
            throw new Error("Incorrect Request Method");
        }
    } catch (error) {
        throw new Error("requestMethodValidator")
        return
    }
}

async function accessTokenValidator(req, res, decryptedPayload, apiObject, payload) {
    try {
        if (apiObject.config?.verification?.accessToken) {
            const tokenResults = await validateToken(
                req,
                res,
                decryptedPayload,
                decryptedPayload?.PlatformName,
                decryptedPayload?.PlatformVersion,
                response
            );

            const updatedToken = await generateToken(tokenResults.decodedToken, process.env.SECRET_KEY);

            Object.assign(decryptedPayload, {
                accessToken: updatedToken,
                userId: tokenResults.userId,
                deviceId: tokenResults.deviceId,
                decodedToken: tokenResults.decodedToken,
                updatedToken,
            });
        }
    } catch (error) {
        throw new Error("accessTokenValidator")
        return
    }
}
async function otpVerificationHandler(req, res, decryptedPayload, apiObject, payload) {
    try {
        if (apiObject.config?.verification?.otp) {
            const otpVerifResult = await otpVerif(req, decryptedPayload);
            Object.assign(decryptedPayload, { otpVerif: otpVerifResult });
            Object.assign(payload, { otpVerif: otpVerifResult });
        }
    } catch (error) {
        throw new Error("otpVerificationHandler")
        return
    }
}

async function permissionHandler(req, res, decryptedPayload, apiObject, payload) {
    try {
        if (apiObject.data?.requestMetaData?.permission) {
            const permission_results = await permissionChecker(req, apiObject.data, decryptedPayload);
            decryptedPayload.permission_results = permission_results;
        }
    } catch (error) {
        throw new Error("permissionHandler")
        return
    }
}

async function fileHandlerExecutor(req, res, decryptedPayload, apiObject, payload) {
    try {
        if (apiObject.config?.file) {
            decryptedPayload.fileHandler = await fileHandler(req, res, apiObject.config.file);
        }
    } catch (error) {
        logMessage([error])
        throw new Error("fileHandlerExecutor")
        return
    }
}

async function parameterValidator(req, res, decryptedPayload, apiObject, payload) {
    try {
        if (apiObject.data?.parameters) {
            await validateParametersMiddleware(req, decryptedPayload, apiObject);
        }
    } catch (error) {
        throw new Error("parameterValidator")
        return
    }
}

async function queryResolverHandler(req, res, decryptedPayload, apiObject, payload) {
    try {
        const queryResolverOutput = await queryResolver(req, decryptedPayload, apiObject);
        decryptedPayload.queryResolverOutput = queryResolverOutput.results;
    } catch (error) {
        logMessage([error])
        throw new Error("queryResolverHandler")
        return
    }
}




async function preProcessHandler(req, res, decryptedPayload, apiObject, payload) {
    try {
        let { data } = apiObject;
        if (data.apiInfo?.preProcessFunction?.length > 0) {
            for (let util of data.apiInfo.preProcessFunction)
                decryptedPayload[util.name] = await util(req, decryptedPayload)
        }
    }
    catch (error) {
        logMessage([error], true)
        throw new Error("preProcessHandler")
        return
    }
}

async function postProcessHandler(req, res, decryptedPayload, apiObject, payload) {
    try {
        let { data } = apiObject;
        if (data.apiInfo?.postProcessFunction) {
            payload.return = await data.apiInfo?.postProcessFunction(req, decryptedPayload)
        } else {
            payload.return = decryptedPayload.queryResolverOutput || {};
            total_count = decryptedPayload.queryResolverOutput?.length || 0;

        }
    }
    catch (error) {
        logMessage([error])
        throw new Error("postProcessHandler")
        return
    }
}


async function responseSender(req, res, decryptedPayload, apiObject, payload) {
    try {
        message = apiObject.response?.successMessage || "Request processed successfully";
        if (decryptedPayload.updatedToken) {
            payload.accessToken = decryptedPayload.updatedToken;
        }
        if (apiObject.config?.file?.download){
            const filePath = path.resolve('Uploads', '1765106319145-Cat-Gallerty.png');
            console.log("FilePath: ", filePath);
            res.setHeader('Content-Disposition', `attachment; filename="${path.basename(filePath)}"`);
            res.setHeader('Content-Type', 'application/octet-stream');

            const fileStream = fs.createReadStream(filePath);
            fileStream.pipe(res);

            fileStream.on('error', (err) => {
                console.error("File stream error:", err);
                if (!res.headersSent) res.status(500).json({ error: "File send failed" });
            });

            fileStream.on('end', () => {
                console.log("File sent successfully");
            });
        }
        else if (apiObject.config?.file?.upload){
            payload.uploadUrl = decryptedPayload.fileHandler.uploadUrl
        }
        if (apiObject.config?.communication?.encryption) {
            const encrypted = encryptObject(payload, decryptedPayload?.encryptionKey);
            await sendResponse(res, 200, "API Hit Successfully", encrypted);
        } else {
            sendResponse(res, 200, `API Hit Successfully: ${apiObject.response?.successMessage}`, payload || {});
        }
    } catch (error) {
        logMessage([error])
        throw new Error("responseSender")
        return
    }
}
const middleware_config = [
    {
        stage: "PreProcessing",
        functions: [
            getApiObjectHandler,
            handleVersionCheckingHandler,
            apiGeneratorHandler,
            platformConfigHandler,
            encryptionHandler,
            requestMethodValidator,
        ],
    },
    {
        stage: "Processing",
        functions: [
            execReqProcessFuncs,
            accessTokenValidator,
            otpVerificationHandler,
            permissionHandler,
            fileHandlerExecutor,
            parameterValidator,
            preProcessHandler,
            queryResolverHandler,
        ],
    },
    {
        stage: "PostProcessing",
        functions: [
            postProcessHandler,
            responseSender,
        ],
    },
];

module.exports = middleware_config;
