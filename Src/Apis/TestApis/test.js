const fetch = require('node-fetch');
const { executeQuery } = require('../../../Services/Integrations/Database/queryExecution');
const logMessage = require('../../../Services/SysFunctions/LogFunctions/consoleLog');
async function translateText(text, sourceLang, targetLang) {
    logMessage([`Translating ${text} from ${sourceLang} to ${targetLang}`]);
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;
    const response = await fetch(url);
    const data = await response.json();
    return data.responseData.translatedText;
}

async function translation(req, decryptedPayload) {
    if (decryptedPayload.queryResolverOutput.length == 0) {
        let pkQuery = `
            SELECT COLUMN_NAME
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
            WHERE TABLE_NAME = ? AND CONSTRAINT_NAME = 'PRIMARY'
            LIMIT 1
        `;
        let pkResult = await executeQuery(pkQuery, [decryptedPayload.table_name]);
        if (pkResult.length === 0) throw new Error(`No primary key found for table ${decryptedPayload.table_name}`);
        let primaryKey = pkResult[0].COLUMN_NAME;

        let query = `
            SELECT ${decryptedPayload.column_name}
            FROM ${decryptedPayload.table_name}
            WHERE ${primaryKey} = ?
        `;

        logMessage(["Translation Query:", query, decryptedPayload.record_id]);
        let results = await executeQuery(query, [decryptedPayload.record_id]);
        if (results.length == 0) return "No data found for translation.";

        let langId;
        let langCheckQuery = `
            SELECT language_code_id FROM language_codes WHERE language_code = ?
        `;
        let langResult = await executeQuery(langCheckQuery, [decryptedPayload.language_code]);

        if (langResult.length == 0) {
            let insertLang = `
                INSERT INTO language_codes (language_code)
                VALUES (?)
            `;
            langId = (await executeQuery(insertLang, [decryptedPayload.language_code])).insertId;
        }
        else{
            langId = langResult[0].language_code_id;
        }

        let translated = await translateText(results[0][decryptedPayload.column_name], 'en', decryptedPayload.language_code);

        let insertTranslation = `
            INSERT INTO translated_entries (record_id, table_name, column_name, language_code_id, translated_text)
            VALUES (?, ?, ?, ?, ?)
        `;
        await executeQuery(insertTranslation, [decryptedPayload.record_id, decryptedPayload.table_name, decryptedPayload.column_name, langId, translated]);

        return { translated, original: results[0][decryptedPayload.column_name] };
    } else {
        return decryptedPayload.queryResolverOutput[0].translated_text;
    }
}

global.GetRecordTranslated_object = {
    templateName: "Test_Template",
    versions: {
        versionData: [
            {
                "*": {
                    steps: [
                        {
                            data: {
                                parameters: {
                                    fields: [
                                        {
                                            name: "language_code",
                                        },
                                        {
                                            name: "user_id",
                                        },
                                        {
                                            name: "column_name",
                                        },
                                        {
                                            name: "table_name",
                                        }
                                    ],
                                },
                                apiInfo: {
                                    preProcessFunctions: [],
                                    query: {
                                        queryPayload: async (req, decryptedPayload) => {
                                            return `
                                            SELECT * 
                                            FROM translated_entries
                                            JOIN language_codes 
                                            WHERE language_code = {{language_code}} AND record_id = {{user_id}} AND table_name = {{table_name}} AND column_name = {{column_name}}
                                            `;
                                        }
                                    },
                                    postProcessFunction: translation
                                },
                            },
                            response: {
                                successMessage: "User Translate Hit successfully!",
                                errorMessage: "Failed to retrieve Translated User.",
                            },
                        },
                    ],
                },
            },
        ],
    },
};
module.exports = { GetRecordTranslated_object }