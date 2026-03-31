const axios = require("axios");
const db = require("../database/db");

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen3:4b";

// Get the database schema for the prompt
function getTableSchema() {
  return `Table: employees
  - id (INTEGER, PRIMARY KEY)
  - name (TEXT)
  - department (TEXT)
  - salary (INTEGER)`;
}

// Generate SQL using Ollama
// Step 3: Send question and prompt template to ollama with ollama client
async function generateSQL(question) {
  const tableSchema = getTableSchema();

  const systemPrompt = `As expert SQL Generator, create SELECT statement from tables in section [[TABLES]] only and following from rules in section [[RULES]].

[[TABLES]]

${tableSchema}@

[[RULES]]

Output show only SQL statement and not show other information
Generate only one SELECT statement
If user want other operations, return value "No No No !!"`;

  try {
    console.log(
      `Connecting to Ollama at ${OLLAMA_URL} with model ${OLLAMA_MODEL}`,
    );

    // Health check - verify Ollama is running
    try {
      await axios.get(`${OLLAMA_URL}/api/tags`, { timeout: 5000 });
      console.log("✓ Ollama server is responding");
    } catch (healthCheckError) {
      throw new Error(
        `Ollama server is not responding at ${OLLAMA_URL}. Make sure Ollama is running: ollama serve`,
      );
    }

    // Step 3: Send question and prompt template to ollama
    const payload = {
      model: OLLAMA_MODEL,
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
      stream: false,
    };

    console.log("Sending request to Ollama:", JSON.stringify(payload, null, 2));

    const response = await axios.post(`${OLLAMA_URL}/api/chat`, payload, {
      timeout: 120000, // 120 second timeout for model inference
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("Ollama response status:", response.status);
    console.log(
      "Ollama response data:",
      JSON.stringify(response.data, null, 2),
    );

    const sqlStatement = response.data.message.content.trim();
    console.log("Extracted SQL (raw):", sqlStatement);

    // Strip markdown code blocks if present (e.g., ```sql SELECT * FROM... ```)
    let cleanSQL = sqlStatement
      .replace(/^```[\w]*\n?/g, "") // Remove opening ```sql or ```
      .replace(/\n?```$/g, "") // Remove closing ```
      .trim();

    console.log("Cleaned SQL:", cleanSQL);

    // Step 4: Check result as SELECT sql from ollama
    // 4.1 Pass then go to step 5
    // 4.2 Fail then return error 500 to client
    if (
      cleanSQL.includes("No No No") ||
      !cleanSQL.toUpperCase().startsWith("SELECT")
    ) {
      console.error("Invalid SQL generated:", cleanSQL);
      throw new Error("Invalid SQL generated: non-SELECT operation requested");
    }

    console.log("✓ Valid SQL:", cleanSQL);
    return cleanSQL;
  } catch (error) {
    console.error("Ollama API error details:", {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url,
    });
    throw new Error(
      `Failed to generate SQL: ${error.response?.data?.error || error.message || "Unknown error from Ollama"}`,
    );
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
