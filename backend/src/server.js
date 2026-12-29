import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./db.js";

dotenv.config();

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins
}));

app.use(express.json());

// Test API
app.get("/", (req, res) => {
  res.send("Library Management API is running");
});

// Test database connection
app.get("/api/health", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS connected");

    res.json({
      message: "Database connected successfully",
      database: rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database connection failed" });
  }
});

// Get all books
app.get("/api/books", async (req, res) => {
  try {
    const [books] = await pool.query(
      "SELECT * FROM books ORDER BY id DESC"
    );

    res.json(books);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to fetch books" });
  }
});

// Add a book
app.post("/api/books", async (req, res) => {
  try {
    const { title, author, category, quantity } = req.body;

    if (
      typeof title !== "string" || !title.trim() ||
      typeof author !== "string" || !author.trim() ||
      typeof category !== "string" || !category.trim() ||
      !Number.isInteger(quantity) || quantity < 0
    ) {
      return res.status(400).json({ message: "Invalid book details" });
    }

    const [result] = await pool.execute(
      `INSERT INTO books (title, author, category, quantity)
       VALUES (?, ?, ?, ?)`,
      [title.trim(), author.trim(), category.trim(), quantity]
    );

    const [books] = await pool.execute(
      "SELECT * FROM books WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json(books[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to add book" });
  }
});

// Update a book
app.put("/api/books/:id", async (req, res) => {
  try {
    const { title, author, category, quantity } = req.body;
    const id = Number(req.params.id);

    if (
      !Number.isInteger(id) || id <= 0 ||
      typeof title !== "string" || !title.trim() ||
      typeof author !== "string" || !author.trim() ||
      typeof category !== "string" || !category.trim() ||
      !Number.isInteger(quantity) || quantity < 0
    ) {
      return res.status(400).json({ message: "Invalid book details" });
    }

    const [result] = await pool.execute(
      `UPDATE books
       SET title = ?, author = ?, category = ?, quantity = ?
       WHERE id = ?`,
      [title.trim(), author.trim(), category.trim(), quantity, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    const [books] = await pool.execute(
      "SELECT * FROM books WHERE id = ?",
      [id]
    );

    res.json(books[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to update book" });
  }
});

// Delete a book
app.delete("/api/books/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid book ID" });
    }

    const [result] = await pool.execute(
      "DELETE FROM books WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to delete book" });
  }
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});