const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Home page
app.get("/", (req, res) => {
    res.send("Smart Shopping Backend is Running!");
});

// Test API
app.get("/api/test", (req, res) => {
    res.json({
        message: "Smart Shopping API is working successfully!"
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
