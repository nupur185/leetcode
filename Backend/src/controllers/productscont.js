
const products = require("../utils/products");

const getStoreProducts = async (req, res) => {
    try {
        const availableProducts = products.filter(
            product => product.available
        );

        return res.status(200).json({
            success: true,
            products: availableProducts
        });

    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Error fetching store products"
        });
    }
};


module.exports = { getStoreProducts };
