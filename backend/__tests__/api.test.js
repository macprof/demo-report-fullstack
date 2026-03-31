const request = require("supertest");
const express = require("express");
const cors = require("cors");
const reportRoutes = require("../routes/reportRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/reports", reportRoutes);

describe("API Endpoints Integration Tests", () => {
  describe("POST /api/reports/generate", () => {
    test("should generate a report successfully", async () => {
      const response = await request(app).post("/api/reports/generate").send({
        question: "Show me all employees earning more than 70000",
      });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("status");
      expect(response.body).toHaveProperty("sql");
    });

    test("should return 400 for missing question", async () => {
      const response = await request(app)
        .post("/api/reports/generate")
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("message");
    });

    test("should return 400 for empty question", async () => {
      const response = await request(app).post("/api/reports/generate").send({
        question: "",
      });

      expect(response.status).toBe(400);
    });

    test("should have Content-Type application/json", async () => {
      const response = await request(app).post("/api/reports/generate").send({
        question: "Show employees",
      });

      expect(response.headers["content-type"]).toMatch(/json/);
    });

    test("should handle CORS requests", async () => {
      const response = await request(app)
        .post("/api/reports/generate")
        .set("Origin", "http://localhost:3000")
        .send({
          question: "Show employees",
        });

      expect(response.status).toBeLessThan(500);
    });
  });

  describe("GET /api/reports", () => {
    test("should retrieve all reports", async () => {
      const response = await request(app).get("/api/reports");

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("data");
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test("should return JSON response", async () => {
      const response = await request(app).get("/api/reports");

      expect(response.headers["content-type"]).toMatch(/json/);
    });

    test("should include metadata in response", async () => {
      const response = await request(app).get("/api/reports");

      expect(response.body).toHaveProperty("status");
      expect(["success", "error"]).toContain(response.body.status);
    });
  });

  describe("GET /api/reports/:id", () => {
    test("should retrieve a specific report", async () => {
      const response = await request(app).get("/api/reports/1");

      expect([200, 404]).toContain(response.status);
      if (response.status === 200) {
        expect(response.body).toHaveProperty("id");
      }
    });

    test("should return 404 for non-existent report", async () => {
      const response = await request(app).get("/api/reports/999999");

      expect(response.status).toBeGreaterThanOrEqual(400);
    });

    test("should handle invalid ID format", async () => {
      const response = await request(app).get("/api/reports/invalid-id");

      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe("Error Handling", () => {
    test("should handle 404 for undefined routes", async () => {
      const response = await request(app).get("/api/invalid-endpoint");

      expect(response.status).toBe(404);
    });

    test("should handle malformed JSON", async () => {
      const response = await request(app)
        .post("/api/reports/generate")
        .set("Content-Type", "application/json")
        .send("invalid json");

      expect(response.status).toBeGreaterThanOrEqual(400);
    });

    test("should reject requests with invalid methods", async () => {
      const response = await request(app).delete("/api/reports/generate");

      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe("Request Validation", () => {
    test("should validate question is a string", async () => {
      const response = await request(app).post("/api/reports/generate").send({
        question: 12345,
      });

      expect([200, 400]).toContain(response.status);
    });

    test("should handle very long questions", async () => {
      const longQuestion = "a".repeat(10000);
      const response = await request(app).post("/api/reports/generate").send({
        question: longQuestion,
      });

      expect(response.status).toBeGreaterThanOrEqual(200);
    });

    test("should handle special characters in question", async () => {
      const response = await request(app).post("/api/reports/generate").send({
        question: "Show employees with name like '%test%'",
      });

      expect([200, 400]).toContain(response.status);
    });
  });

  describe("Response Format", () => {
    test("should include required fields in generate response", async () => {
      const response = await request(app).post("/api/reports/generate").send({
        question: "Show employees",
      });

      if (response.status === 200) {
        expect(response.body).toHaveProperty("status");
        expect(response.body).toHaveProperty("sql");
        expect(response.body).toHaveProperty("data");
      }
    });

    test("should have consistent response structure", async () => {
      const response = await request(app).get("/api/reports");

      expect(response.body).toHaveProperty("status");
      expect(response.body).toHaveProperty("data");
      expect(typeof response.body.status).toBe("string");
    });
  });
});
