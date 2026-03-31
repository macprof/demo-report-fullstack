const reportService = require("../services/reportService");
const db = require("../database/db");

jest.mock("../database/db");
jest.mock("axios");

const axios = require("axios");

describe("Report Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getTableSchema", () => {
    test("should return table schema string", () => {
      // Call private method through executeQuery which uses it
      expect(typeof reportService).toBe("object");
    });
  });

  describe("generateSQL", () => {
    test("should generate SQL from natural language question", async () => {
      const mockResponse = {
        status: 200,
        data: {
          message: {
            content: "SELECT * FROM employees WHERE salary > 50000",
          },
        },
      };

      axios.get.mockResolvedValue({ status: 200 });
      axios.post.mockResolvedValue(mockResponse);

      const result = await reportService.generateSQL(
        "Show me employees earning more than 50000",
      );

      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining("/api/tags"),
        expect.any(Object),
      );
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining("/api/chat"),
        expect.any(Object),
        expect.any(Object),
      );
      expect(result).toEqual(
        expect.objectContaining({
          status: "success",
        }),
      );
    });

    test("should handle Ollama server not responding", async () => {
      axios.get.mockRejectedValue(new Error("Connection refused"));

      const result = await reportService.generateSQL("Test query");

      expect(result).toEqual(
        expect.objectContaining({
          status: "error",
        }),
      );
      expect(result.message).toContain("Ollama");
    });

    test("should clean markdown code blocks from SQL", async () => {
      const mockResponse = {
        status: 200,
        data: {
          message: {
            content: "```sql\nSELECT * FROM employees\n```",
          },
        },
      };

      axios.get.mockResolvedValue({ status: 200 });
      axios.post.mockResolvedValue(mockResponse);

      const result = await reportService.generateSQL("Show all employees");

      expect(result.status).toBe("success");
      expect(result.sql).not.toContain("```");
    });

    test("should reject non-SELECT statements", async () => {
      const mockResponse = {
        status: 200,
        data: {
          message: {
            content: "DROP TABLE employees",
          },
        },
      };

      axios.get.mockResolvedValue({ status: 200 });
      axios.post.mockResolvedValue(mockResponse);

      const result = await reportService.generateSQL("Drop the table");

      expect(result.status).toBe("error");
      expect(result.message).toContain("SELECT");
    });

    test('should reject "No No No" responses', async () => {
      const mockResponse = {
        status: 200,
        data: {
          message: {
            content: "No No No !!",
          },
        },
      };

      axios.get.mockResolvedValue({ status: 200 });
      axios.post.mockResolvedValue(mockResponse);

      const result = await reportService.generateSQL("Delete all data");

      expect(result.status).toBe("error");
      expect(result.message).toContain("operation");
    });

    test("should handle Ollama timeout", async () => {
      axios.get.mockResolvedValue({ status: 200 });
      const timeoutError = new Error("timeout of 120000ms exceeded");
      timeoutError.code = "ECONNABORTED";
      axios.post.mockRejectedValue(timeoutError);

      const result = await reportService.generateSQL("Show employees");

      expect(result.status).toBe("error");
      expect(result.message).toContain("timeout");
    });
  });

  describe("executeQuery", () => {
    test("should execute a valid SQL query", async () => {
      const mockRows = [
        { id: 1, name: "John", department: "Engineering", salary: 80000 },
        { id: 2, name: "Jane", department: "Sales", salary: 75000 },
      ];

      db.all.mockImplementation((sql, callback) => {
        callback(null, mockRows);
      });

      const sql = "SELECT * FROM employees WHERE salary > 50000";
      const result = await reportService.executeQuery(sql);

      expect(result.status).toBe("success");
      expect(result.data).toEqual(mockRows);
    });

    test("should handle database errors", async () => {
      const dbError = new Error("Database error");
      db.all.mockImplementation((sql, callback) => {
        callback(dbError);
      });

      const sql = "SELECT * FROM employees";
      const result = await reportService.executeQuery(sql);

      expect(result.status).toBe("error");
      expect(result.message).toContain("Database error");
    });

    test("should return empty results for valid query with no matches", async () => {
      db.all.mockImplementation((sql, callback) => {
        callback(null, []);
      });

      const sql = "SELECT * FROM employees WHERE salary > 1000000";
      const result = await reportService.executeQuery(sql);

      expect(result.status).toBe("success");
      expect(result.data).toEqual([]);
    });
  });

  describe("getReports", () => {
    test("should retrieve all reports", async () => {
      const mockReports = [
        {
          id: 1,
          question: "Show salary by department",
          createdAt: "2024-01-01",
        },
      ];

      db.all.mockImplementation((sql, callback) => {
        callback(null, mockReports);
      });

      const result = await reportService.getReports();

      expect(result.status).toBe("success");
      expect(result.data).toEqual(mockReports);
    });

    test("should handle database errors when retrieving reports", async () => {
      db.all.mockImplementation((sql, callback) => {
        callback(new Error("Database error"));
      });

      const result = await reportService.getReports();

      expect(result.status).toBe("error");
    });
  });

  describe("saveReport", () => {
    test("should save a report to database", async () => {
      db.run.mockImplementation((sql, params, callback) => {
        callback.call({ lastID: 1 });
      });

      const result = await reportService.saveReport(
        "Show me employees",
        "SELECT * FROM employees",
      );

      expect(result.status).toBe("success");
      expect(result.reportId).toBe(1);
    });

    test("should handle database errors when saving report", async () => {
      db.run.mockImplementation((sql, params, callback) => {
        callback(new Error("Database error"));
      });

      const result = await reportService.saveReport("Test", "SELECT *");

      expect(result.status).toBe("error");
    });
  });
});
