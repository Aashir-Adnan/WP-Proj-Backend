const { OAuth2Client } = require('google-auth-library');
const axios = require("axios")
const jwt = require("jsonwebtoken");



async function signUpVerif(req, decryptedPayload) {
    const signUp_flag = decryptedPayload["signUp_flag"];
    const idToken = decryptedPayload["idToken"]; 
    console.log("signUp_flag:", signUp_flag);

    switch (signUp_flag) {
        case "Firebase": {
            const decoded = jwt.decode(idToken, { complete: true });
            console.log(decoded.payload);
            return {
                success: true,
                email: decoded.payload.email,
                name: decoded.payload.name,
                picture: decoded.payload.picture,
                source: "Firebase"
            };
        }
        case "Google": {
                const response = await axios.get(`https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`);
                const payload = response.data;

                console.log("Google Token Info Payload:", payload);

                return {
                    success: true,
                    userId: payload.sub,
                    email: payload.email,
                    name: payload.name,
                    picture: payload.picture,
                    source: "Google"
                };
        }
        case "Facebook":
            return { success: false, error: "Facebook verification not implemented yet" };

        case "Microsoft":
            return { success: false, error: "Microsoft verification not implemented yet" };

        default:
            return { success: false, error: "Unsupported signUp_flag" };
    }
}

module.exports = {signUpVerif}
