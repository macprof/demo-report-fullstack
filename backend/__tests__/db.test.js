const { Database, dbPath } = require("../database/db");
const fs = require("fs");

describe("Database Operations", () => {
  let dbInstance;

  beforeEach(async () => {
    // Ensure a clean database for each test
    if (fs.existsSync(dbPath)) {
      fs.unlinkSync(dbPath);
    }
    dbInstance = new Database();
    await dbInstance.initialize();
  });

  afterEach(async () => {
    await dbInstance.close();
    if (fs.existsSync(dbPath)) {
      fs.unlinkSync(dbPath);
    }
  });

  test("should initialize database without errors", async () => {
    expect(dbInstance.db).toBeDefined();
  });

  test("should create tables if not exist and insert sample data", async () => {
    const employees = await dbInstance.query("SELECT * FROM employees");
    expect(employees.length).toBeGreaterThan(0);
    expect(employees[0]).toHaveProperty("name");
    expect(employees[0]).toHaveProperty("department");
    expect(employees[0]).toHaveProperty("salary");
  });

  test("should not insert sample data if table is not empty", async () => {
    // Re-initialize to simulate a second run
    await dbInstance.close();
    dbInstance = new Database();
    await dbInstance.initialize(); // This should not insert sample data again

    const employees = await dbInstance.query("SELECT * FROM employees");
    expect(employees.length).toBe(5); // Still 5 from initial insert
  });

  test("should retrieve data from table using query method", async () => {
    const employee = await dbInstance.query(
      "SELECT * FROM employees WHERE name = ?",
      ["Alice Johnson"],
    );
    expect(employee).toBeDefined();
    expect(employee[0].name).toBe("Alice Johnson");
  });

  test("should retrieve multiple rows using query method", async () => {
    const engineers = await dbInstance.query(
      "SELECT * FROM employees WHERE department = ?",
      ["Engineering"],
    );
    expect(engineers.length).toBe(2);
    expect(engineers[0].department).toBe("Engineering");
    expect(engineers[1].department).toBe("Engineering");
  });

  test("should handle query with no results", async () => {
    const nonExistent = await dbInstance.query(
      "SELECT * FROM employees WHERE name = ?",
      ["Non Existent"],
    );
    expect(nonExistent.length).toBe(0);
  });

  test("should handle database connection error", async () => {
    // Simulate a database error by providing an invalid path
    const invalidDbPath = path.join(__dirname, "invalid/path/test_db.db");
    if (fs.existsSync(invalidDbPath)) {
      fs.unlinkSync(invalidDbPath);
    }

    const errorDbInstance = new Database();
    // Temporarily override dbPath to simulate an error
    errorDbInstance.dbPath = invalidDbPath;
    await expect(errorDbInstance.initialize()).rejects.toThrow();
  });

  test("should handle table creation error", async () => {
    // Simulate an error during table creation by trying to create an invalid table
    const originalRun = dbInstance.db.run;
    dbInstance.db.run = jest.fn((sql, callback) => {
      if (sql.includes("CREATE TABLE IF NOT EXISTS employees")) {
        callback(new Error("Mock table creation error"));
      } else {
        originalRun(sql, callback);
      }
    });

    await expect(dbInstance.createTablesIfNotExist()).rejects.toThrow(
      "Mock table creation error",
    );
    dbInstance.db.run = originalRun; // Restore original function
  });

  test("should handle sample data insertion error", async () => {
    const originalRun = dbInstance.db.run;
    dbInstance.db.run = jest.fn((sql, data, callback) => {
      if (sql.includes("INSERT INTO employees")) {
        callback(new Error("Mock insert error"));
      } else {
        originalRun(sql, data, callback);
      }
    });

    await expect(dbInstance.insertSampleData()).rejects.toThrow(
      "Mock insert error",
    );
    dbInstance.db.run = originalRun; // Restore original function
  });

  test("should handle query error", async () => {
    const originalAll = dbInstance.db.all;
    dbInstance.db.all = jest.fn((sql, params, callback) => {
      callback(new Error("Mock query error"));
    });

    await expect(
      dbInstance.query("SELECT * FROM non_existent_table"),
    ).rejects.toThrow("Mock query error");

    dbInstance.db.all = originalAll; // Restore original function
  });
});

test("should update data in table", (done) => {
  db.run(
    "INSERT INTO employees_test (name, department, salary) VALUES (?, ?, ?)",
    ["Charlie", "Engineering", 85000],
    () => {
      db.run(
        "UPDATE employees_test SET salary = ? WHERE name = ?",
        [95000, "Charlie"],
        function (err) {
          expect(err).toBeNull();
          expect(this.changes).toBe(1);
          done();
        },
      );
    },
  );
});

test("should delete data from table", (done) => {
  db.run(
    "INSERT INTO employees_test (name, department, salary) VALUES (?, ?, ?)",
    ["David", "Sales", 65000],
    () => {
      db.run(
        "DELETE FROM employees_test WHERE name = ?",
        ["David"],
        function (err) {
          expect(err).toBeNull();
          expect(this.changes).toBe(1);
          done();
        },
      );
    },
  );
});

test("should handle empty result set", (done) => {
  db.get("SELECT * FROM employees_test WHERE id = ?", [999], (err, row) => {
    expect(err).toBeNull();
    expect(row).toBeUndefined();
    done();
  });
});
