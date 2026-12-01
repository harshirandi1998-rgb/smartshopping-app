const express = require("express");
const app = express();

const productRoutes = require("./products");

app.use(express.json());

app.use("/api/products", productRoutes);

app.get("/", (req, res) => {
  res.send("SmartCart Backend is Running!");
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
