
const Product = require("../models/product");
const User = require("../models/user");
const mongoose = require("mongoose");

const getStoreProducts = async (req, res) => {
    try {
        const products = await Product.find();

        return res.status(200).json({
            success: true,
            products
        });

    } catch (err) {
        console.error("Error fetching store products:", err);
        return res.status(500).json({
            success: false,
            message: "Error fetching store products"
        });
    }
};


const redeemProduct = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { productId, quantity } = req.body;

        // Validate quantity
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 3) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be between 1 and 3"
            });
        }

        await session.withTransaction(async () => {

            // Find product
            const product = await Product.findOne({ id: productId }).session(session);

            if (!product) {
                throw new Error("PRODUCT_NOT_FOUND");
            }

            // Premium is not available for redemption yet
            if (product.productType === "premium") {
                throw new Error("PREMIUM_NOT_AVAILABLE");
            }

            const coinsUsed = product.coinPrice * quantity;

            // Deduct coins only if user has sufficient balance
            const user = await User.findOneAndUpdate(
                {
                    _id: req.result._id,
                    coin: { $gte: coinsUsed }
                },
                {
                    $inc: { coin: -coinsUsed },
                    $push: {
                        orders: {
                            productId: product.id,
                            productName: product.productName,
                            productType: product.productType,
                            pricePerUnit: product.coinPrice,
                            quantity,
                            coinsUsed,
                            status: "ordered",
                            orderedAt: new Date()
                        }
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!user) {
                throw new Error("INSUFFICIENT_COINS");
            }

            // Deduct stock atomically
            const updatedProduct = await Product.findOneAndUpdate(
                {
                    id: productId,
                    available: { $gte: quantity }
                },
                {
                    $inc: { available: -quantity }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedProduct) {
                throw new Error("OUT_OF_STOCK");
            }

            // Save response data
            req.redeemResult = {
                coinBalance: user.coin,
                coinsUsed,
                order: user.orders[user.orders.length - 1],
                remainingStock: updatedProduct.available
            };
        });

        return res.status(200).json({
            success: true,
            message: "Product redeemed successfully",
            ...req.redeemResult
        });

    } catch (err) {
        console.error("Redeem error:", err);

        const errors = {
            PRODUCT_NOT_FOUND: [404, "Product not found"],
            PREMIUM_NOT_AVAILABLE: [400, "Premium subscription is not available yet"],
            INSUFFICIENT_COINS: [400, "Insufficient coins"],
            OUT_OF_STOCK: [400, "Product is out of stock"]
        };

        const [status, message] = errors[err.message] || [
            500,
            "Something went wrong while redeeming product"
        ];

        return res.status(status).json({
            success: false,
            message
        });

    } finally {
        await session.endSession();
    }
};

const getMyOrders = async (req, res) => {
    try {
        const user = await User.findById(req.result._id)
            .select("orders");

        return res.status(200).json({
            success: true,
            orders: user.orders
        });

    } catch (err) {
        console.error("Error fetching orders:", err);

        return res.status(500).json({
            success: false,
            message: "Error fetching order history"
        });
    }
};

module.exports = { getStoreProducts, redeemProduct, getMyOrders };
