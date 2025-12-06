const validateParametersMiddleware = async (req,  decryptedPayload, apiObject) => {
    try {
        const { config, data } = apiObject;
        let parameters;
        parameters = data.parameters.fields;
        if(parameters)
       { for (const paramConfig of parameters) {
            const paramName = paramConfig.name;
            const paramValue = decryptedPayload[paramName] || req.query[paramName];
            if (paramConfig.required && (paramValue === undefined || paramValue === null)) {
                const errorMessage = `Missing required parameter: ${paramName}`;
                console.error(errorMessage);
                throw new Error(errorMessage);
            }

            if (paramConfig.validations) {
                for (const validationName of paramConfig.validations) {
                    const validationFunction = global[validationName];

                    if (!validationFunction) {
                        const errorMessage = `Validation function not found: ${validationName}`;
                        console.error(errorMessage);
                        throw new Error(errorMessage);

                    }

                    try {
                        validationFunction(req, paramValue); 
                    } catch (validationError) {
                        const errorMessage = `Validation failed for ${paramName}: ${validationError.message}`;
                        throw new Error(errorMessage);
                    }
                }
            }
        }}
    } catch (error) {
        throw new Error(error.message)

    }
};

module.exports = validateParametersMiddleware;
