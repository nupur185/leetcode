
const express = require("express");
const productsRouter = express.Router();
const userMiddleware= require('../middleware/userMiddleware');

const { getStoreProducts, redeemProduct, getMyOrders } = require("../controllers/productscont");

productsRouter.get("/products", getStoreProducts);
productsRouter.post("/redeem", userMiddleware, redeemProduct);
productsRouter.get("/my-orders", userMiddleware, getMyOrders);
module.exports = productsRouter;
