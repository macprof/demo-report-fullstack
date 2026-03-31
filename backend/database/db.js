const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "../test_db.db");

class Database {
  // ...existing code...
}

module.exports = { Database, dbPath };
  constructor() {
    this.db = null;
  }

  initialize() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          console.error("Error opening database:", err);
          reject(err);
        } else {
          console.log("Connected to SQLite database at:", dbPath);
          this.createTablesIfNotExist()
            .then(() => resolve())
            .catch(reject);
        }
      });
    });
  }

  createTablesIfNotExist() {
    return new Promise((resolve, reject) => {
      this.db.run(
        `CREATE TABLE IF NOT EXISTS employees (
          id INTEGER PRIMARY KEY,
          name TEXT,
          department TEXT,
          salary INTEGER
        )`,
        (err) => {
          if (err) {
            console.error("Error creating table:", err);
            reject(err);
          } else {
            console.log("Employees table created or already exists");
            // Check if table is empty and insert sample data if needed
            this.db.get(
              "SELECT COUNT(*) as count FROM employees",
              (err, row) => {
                if (!err && row.count === 0) {
                  this.insertSampleData().then(resolve).catch(reject);
                } else {
                  resolve();
                }
              },
            );
          }
        },
      );
    });
  }

  insertSampleData() {
    return new Promise((resolve, reject) => {
      const sampleData = [
        ["Alice Johnson", "Engineering", 95000],
        ["Bob Smith", "Sales", 75000],
        ["Carol White", "Engineering", 100000],
        ["David Brown", "Marketing", 70000],
        ["Emma Davis", "Operations", 65000],
      ];

      let inserted = 0;
      sampleData.forEach((data) => {
        this.db.run(
          "INSERT INTO employees (name, department, salary) VALUES (?, ?, ?)",
          data,
          (err) => {
            if (err) {
              console.error("Error inserting sample data:", err);
              reject(err);
            } else {
              inserted++;
              if (inserted === sampleData.length) {
                console.log("Sample data inserted into employees table");
                resolve();
              }
            }
          },
        );
      });
    });
  }

  query(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows || []);
        }
      });
    });
  }

  close() {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            console.error("Error closing database:", err);
            reject(err);
          } else {
            console.log("Database connection closed");
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }
}

module.exports = new Database();
