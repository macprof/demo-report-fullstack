require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./database/db");
const reportRoutes = require("./routes/reportRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use(reportRoutes);

// Health check endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Report Generation API",
    status: "running",
    endpoints: {
      report: "POST /api/report",
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});

// Initialize database and start server
async function startServer() {
  try {
    await db.initialize();
    console.log("Database initialized successfully");

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down...");
  await db.close();
  process.exit(0);
});

startServer();
