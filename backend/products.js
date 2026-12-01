const express = require("express");
const router = express.Router();

const products = [
  {
    id: 1,
    name: "Laptop",
    price: 800,
    category: "Electronics"
  },
  {
    id: 2,
    name: "Headphones",
    price: 50,
    category: "Accessories"
  },
  {
    id: 3,
    name: "Smartphone",
    price: 600,
    category: "Electronics"
  }
];

router.get("/", (req, res) => {
  res.json(products);
});

module.exports = router;
