const OpenAI = require("openai");
const db = require("../database/db");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Get the database schema for the prompt
function getTableSchema() {
  return `Table: employees
  - id (INTEGER, PRIMARY KEY)
  - name (TEXT)
  - department (TEXT)
  - salary (INTEGER)`;
}

// Generate SQL using OpenAI
async function generateSQL(question) {
  const tableSchema = getTableSchema();

  const systemPrompt = `As expert SQL Generator, create SELECT statement from tables in section [[TABLES]] only and following from rules in section [[RULES]].

[[TABLES]]

${tableSchema}

[[RULES]]

Output show only SQL statement and not show other information
Generate only one SELECT statement
If user want other operations, return value "No No No !!"`;

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: question,
        },
      ],
      temperature: 0,
      max_tokens: 200,
    });

    const sqlStatement = response.choices[0].message.content.trim();

    // Validate that it's a SELECT statement
    if (
      sqlStatement.includes("No No No") ||
      !sqlStatement.toUpperCase().startsWith("SELECT")
    ) {
      throw new Error("Invalid SQL generated: non-SELECT operation requested");
    }

    return sqlStatement;
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error(`Failed to generate SQL: ${error.message}`);
  }
}

// Execute SQL query
async function executeQuery(sqlStatement) {
  try {
    const results = await db.query(sqlStatement);
    return results;
  } catch (error) {
    console.error("Database query error:", error);
    throw new Error(`Failed to execute query: ${error.message}`);
  }
}

// Generate report
async function generateReport(question) {
  try {
    // Validate input
    if (!question || typeof question !== "string" || !question.trim()) {
      throw new Error("Question is required and must be a non-empty string");
    }

    // Generate SQL from question
    const sql = await generateSQL(question);
    console.log("Generated SQL:", sql);

    // Execute SQL query
    const results = await executeQuery(sql);

    // Check if results are empty
    if (!results || results.length === 0) {
      return {
        success: false,
        statusCode: 404,
        message: "Data not found",
      };
    }

    // Format response
    return {
      success: true,
      statusCode: 200,
      data: {
        results: results,
        page_no: 1,
        size: results.length,
      },
    };
  } catch (error) {
    console.error("Report generation error:", error);
    return {
      success: false,
      statusCode: 500,
      message: error.message || "System error",
    };
  }
}

module.exports = {
  generateReport,
  generateSQL,
  executeQuery,
};
