const axios = require('axios');
const { encryptObject } = require('../../SysFunctions/Encryption/aes');

const platformKeys = {
    publicKey: 'SCHOLARSPACE',
    privateKey: 'EDARETE_ENC'
};

let req = {
    reqData : encryptObject({
        actionPerformerURDD: 1
    }, platformKeys.privateKey),
    encryptionDetails : {
        PlatformName: "Web App",
        PlatformVersion: "1.0"
    }
}


const simulateApiCall = async (method, data = null) => {
    try {
        const baseUrl = 'http://localhost:3000/api/crud/users';
        const headers = {
            'Content-Type': 'application/json',
        };

        let config = {
            method,
            url: baseUrl,
            headers
        };

        config.data = {
            encryptedRequest: encryptObject(req, platformKeys.publicKey)
        };
        

        console.log(`\n=== Simulating ${method} Request ===`);
        console.log('Request Config:', JSON.stringify(config, null, 2));

        const response = await axios(config);
        console.log(`\n${method} Response:`, JSON.stringify(response.data, null, 2));
        return response.data;

    } catch (error) {
        console.error(`\n${method} Error:`, error.response ? error.response.data : error.message);
        throw error;
    }
};

// Main function to run all test cases
const runTests = async () => {
    try {
        console.log('\n=== Starting API Simulation Tests ===\n');

        console.log('\nTesting READ operation...');
        await simulateApiCall('GET');


        console.log('\n=== API Simulation Tests Completed ===\n');

    } catch (error) {
        console.error('\nTest Suite Error:', error.message);
    }
};

runTests();
