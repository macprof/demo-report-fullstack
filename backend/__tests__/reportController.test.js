const reportController = require("../controllers/reportController");
const reportService = require("../services/reportService");

jest.mock("../services/reportService");

describe("Report Controller", () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      query: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe("generateReport", () => {
    test("should generate a report from a question", async () => {
      req.body = {
        question: "Show me all employees",
      };

      const mockServiceResponse = {
        status: "success",
        sql: "SELECT * FROM employees",
        data: [
          { id: 1, name: "John", salary: 80000 },
          { id: 2, name: "Jane", salary: 75000 },
        ],
      };

      reportService.generateSQL.mockResolvedValue(mockServiceResponse);
      reportService.executeQuery.mockResolvedValue(mockServiceResponse);
      reportService.saveReport.mockResolvedValue({
        status: "success",
        reportId: 1,
      });

      await reportController.generateReport(req, res);

      expect(reportService.generateSQL).toHaveBeenCalledWith(
        "Show me all employees",
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "success",
        }),
      );
    });

    test("should handle missing question", async () => {
      req.body = {};

      await reportController.generateReport(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining("question"),
        }),
      );
    });

    test("should handle SQL generation errors", async () => {
      req.body = {
        question: "Drop all tables",
      };

      reportService.generateSQL.mockResolvedValue({
        status: "error",
        message: "Only SELECT statements allowed",
      });

      await reportController.generateReport(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "error",
        }),
      );
    });

    test("should handle query execution errors", async () => {
      req.body = {
        question: "Show employees",
      };

      reportService.generateSQL.mockResolvedValue({
        status: "success",
        sql: "SELECT * FROM employees",
      });

      reportService.executeQuery.mockResolvedValue({
        status: "error",
        message: "Database error",
      });

      await reportController.generateReport(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });

    test("should handle save report errors", async () => {
      req.body = {
        question: "Show employees",
      };

      reportService.generateSQL.mockResolvedValue({
        status: "success",
        sql: "SELECT * FROM employees",
      });

      reportService.executeQuery.mockResolvedValue({
        status: "success",
        data: [],
      });

      reportService.saveReport.mockResolvedValue({
        status: "error",
        message: "Failed to save report",
      });

      await reportController.generateReport(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe("getReports", () => {
    test("should retrieve all reports", async () => {
      const mockReports = [
        {
          id: 1,
          question: "Show employees",
          createdAt: "2024-01-01",
        },
      ];

      reportService.getReports.mockResolvedValue({
        status: "success",
        data: mockReports,
      });

      await reportController.getReports(req, res);

      expect(reportService.getReports).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          data: mockReports,
        }),
      );
    });

    test("should handle errors when retrieving reports", async () => {
      reportService.getReports.mockResolvedValue({
        status: "error",
        message: "Database error",
      });

      await reportController.getReports(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "error",
        }),
      );
    });
  });

  describe("getReport", () => {
    test("should retrieve a specific report by ID", async () => {
      req.params = { id: 1 };

      const mockReport = {
        id: 1,
        question: "Show employees",
        sql: "SELECT * FROM employees",
        result: [],
        createdAt: "2024-01-01",
      };

      reportService.getReports.mockResolvedValue({
        status: "success",
        data: [mockReport],
      });

      await reportController.getReport(req, res);

      expect(reportService.getReports).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockReport);
    });

    test("should return 404 if report not found", async () => {
      req.params = { id: 999 };

      reportService.getReports.mockResolvedValue({
        status: "success",
        data: [],
      });

      await reportController.getReport(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining("not found"),
        }),
      );
    });

    test("should handle missing ID parameter", async () => {
      req.params = {};

      await reportController.getReport(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });
});
