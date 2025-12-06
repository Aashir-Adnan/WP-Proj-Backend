const logMessage = require("../../SysFunctions/LogFunctions/consoleLog");
const db = require('./databaseAbstraction');
const { projectDB } = require('./projectDb');

async function executeQuery(query, values, connection) {

  let conn = connection;
  if (!query) {logMessage(["Empty/Null Query Provided"]); return [];}
  try {
    if (!conn) {
      conn = await projectDB();
    }
    const convertedSyntax = db.convertQuery(query);
    const { query: convertedQuery, values: convertedValues } = db.convertQueryForPostgres(convertedSyntax, values);
    const result = await db.executeQuery(conn, convertedQuery, convertedValues);
    return result;
  } finally {
    if (conn) {
      db.releaseConnection(conn);
    }
  }
}

module.exports = { executeQuery };
