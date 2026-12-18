
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: "https://chandikagihan2.github.io"
}));

app.use(express.json());

app.get("/api/test", (req, res) => {

    res.json({
        message: "Quiz Adventure API is working!"
    });

});

app.get("/api/db-test", async (req, res) => {

    try {

        const [rows] = await db.query("SELECT 1 AS result");

        res.json({
            message: "Database connection successful!",
            data: rows
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Database connection failed"
        });

    }

});

app.get("/api/questions", async (req, res) => {

    try {

        const grade = req.query.grade;
        const operation = req.query.operation;

        const [rows] = await db.query(
            "SELECT * FROM questions WHERE grade = ? AND operation = ?",
            [grade, operation]
        );

        res.json(rows);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Failed to fetch questions"
        });

    }

});

app.listen(PORT, "0.0.0.0", () => {

    console.log(`Server running on port ${PORT}`);

});
