
const express = require("express");
const productsRouter = express.Router();

const { getStoreProducts } = require("../controllers/productscont");

productsRouter.get("/products", getStoreProducts);
module.exports = productsRouter;
