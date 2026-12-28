
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./db.js";

dotenv.config();

const app = express();

app.use(express.json());

app.use(cors({
    origin: process.env.FRONTEND_URL
}));

// HOME API
app.get("/", (req, res) => {
    res.send("Library Management API is running");
});

// TEST DATABASE CONNECTION
app.get("/api/health", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT 1 AS connected");

        res.json({
            message: "Database connected successfully",
            database: rows[0]
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// GET ALL BOOKS
app.get("/api/books", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM books ORDER BY id DESC"
        );

        res.status(200).json(rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch books"
        });
    }
});

// GET SINGLE BOOK
app.get("/api/books/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await pool.execute(
            "SELECT * FROM books WHERE id = ?",
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.json(rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch book"
        });
    }
});

// ADD BOOK
app.post("/api/books", async (req, res) => {
    try {
        const { title, author, category, quantity } = req.body;

        if (
            typeof title !== "string" || !title.trim() ||
            typeof author !== "string" || !author.trim() ||
            typeof category !== "string" || !category.trim() ||
            !Number.isInteger(quantity) ||
            quantity < 0
        ) {
            return res.status(400).json({
                message: "Please enter valid book details"
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO books
            (title, author, category, quantity)
            VALUES (?, ?, ?, ?)`,
            [
                title.trim(),
                author.trim(),
                category.trim(),
                quantity
            ]
        );

        const [rows] = await pool.execute(
            "SELECT * FROM books WHERE id = ?",
            [result.insertId]
        );

        res.status(201).json({
            message: "Book added successfully",
            book: rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to add book"
        });
    }
});

// UPDATE BOOK
app.put("/api/books/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { title, author, category, quantity } = req.body;

        if (
            typeof title !== "string" || !title.trim() ||
            typeof author !== "string" || !author.trim() ||
            typeof category !== "string" || !category.trim() ||
            !Number.isInteger(quantity) ||
            quantity < 0
        ) {
            return res.status(400).json({
                message: "Please enter valid book details"
            });
        }

        const [result] = await pool.execute(
            `UPDATE books
             SET title = ?,
                 author = ?,
                 category = ?,
                 quantity = ?
             WHERE id = ?`,
            [
                title.trim(),
                author.trim(),
                category.trim(),
                quantity,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        const [rows] = await pool.execute(
            "SELECT * FROM books WHERE id = ?",
            [id]
        );

        res.json({
            message: "Book updated successfully",
            book: rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update book"
        });
    }
});

// DELETE BOOK
app.delete("/api/books/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.execute(
            "DELETE FROM books WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.json({
            message: "Book deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete book"
        });
    }
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
