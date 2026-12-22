require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./src/models/product');
const connectDB = require('./src/config/db');

const products = [
    {
        id: "premium-subscription",
        productName: "30-Day Premium Subscription",
        productType: "premium",
        description: "Enjoy premium CodePeak features",
        coinPrice: 6000,
        image: "/images/premium.png",
        available: 0
    },
    {
        id: "codepeak-tshirt",
        productName: "CodePeak T-Shirt",
        productType: "tshirt",
        description: "Redeem your coding companion",
        coinPrice: 7200,
        image: "/images/tshirt.png",
        available: 0
    },
    {
        id: "codepeak-cap",
        productName: "CodePeak Cap",
        productType: "cap",
        description: "Available in black and white",
        coinPrice: 6500,
        image: "/images/cap.png",
        available: 5
    },
    {
        id: "codepeak-kit",
        productName: "CodePeak Kit",
        productType: "kit",
        description: "Exclusive CodePeak merchandise kit",
        coinPrice: 9400,
        image: "/images/kit.png",
        available: 6
    },
    {
        id: "codepeak-hoodie",
        productName: "CodePeak Hoodie",
        productType: "hoodie",
        description: "Stay warm. Keep coding.",
        coinPrice: 16000,
        image: "/images/hoodie.png",
        available: 0
    }
];

const seedProducts = async () => {
    try {
        await connectDB();

        for (const product of products) {
            await Product.updateOne(
                { id: product.id },
                { $setOnInsert: product },
                { upsert: true }
            );
        }

        console.log('Products seeded successfully!');
    } catch (error) {
        console.error('Error seeding products:', error);
    } finally {
        await mongoose.connection.close();
    }
};

seedProducts();
