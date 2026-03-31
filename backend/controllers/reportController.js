const reportService = require("../services/reportService");

async function generateReport(req, res) {
  try {
    const { question } = req.body;

    // Validate input
    if (!question) {
      return res.status(400).json({ message: "Question field is required" });
    }

    // Generate report
    const result = await reportService.generateReport(question);

    if (!result.success) {
      if (result.statusCode === 404) {
        return res.status(404).json({ message: result.message });
      } else {
        return res.status(500).json({ message: result.message });
      }
    }

    // Return success response
    return res.status(200).json(result.data);
  } catch (error) {
    console.error("Controller error:", error);
    return res.status(500).json({ message: "System error" });
  }
}

module.exports = {
  generateReport,
};
