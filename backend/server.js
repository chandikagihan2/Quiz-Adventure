
const express = require("express");

const app = express();

const PORT = 3000;

app.get("/api/test", (req, res) => {
    res.json({
        message: "Quiz Adventure API is working!"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
