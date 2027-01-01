// ==========================================
// ASYNC ERROR HANDLER
// ==========================================

const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);


// ==========================================
// GET PRODUCT MODEL
// ==========================================

const getProductModel = (req) => req.app.locals.models.Product;


// ==========================================
// GET ALL PRODUCTS
// ==========================================

exports.getAllProducts = asyncHandler(async (req, res) => {

    const products = await getProductModel(req)
        .find()
        .sort({ productName: 1 });

    res.json({
        success: true,
        count: products.length,
        data: products
    });

});


// ==========================================
// GET PRODUCTS BY PRICE RANGE
// ==========================================

exports.getByPriceRange = asyncHandler(async (req, res) => {

    const min = Number(req.query.min ?? 500);
    const max = Number(req.query.max ?? 1000);

    if (
        !Number.isFinite(min) ||
        !Number.isFinite(max) ||
        min < 0 ||
        max < min
    ) {
        return res.status(400).json({
            success: false,
            message: 'Provide valid min and max prices.'
        });
    }

    const filter = {
        price: {
            $gte: min,
            $lte: max
        }
    };

    if (req.query.productName) {
        filter.productName = new RegExp(
            escapeRegex(String(req.query.productName)),
            'i'
        );
    }

    const products = await getProductModel(req).find(filter);

    res.json({
        success: true,
        count: products.length,
        data: products
    });

});


// ==========================================
// GET EXPIRED PRODUCTS
// ==========================================

exports.getExpiredProducts = asyncHandler(async (req, res) => {

    const products = await getProductModel(req).find({
        expiryDate: {
            $lt: new Date()
        }
    });

    res.json({
        success: true,
        count: products.length,
        data: products
    });

});


// ==========================================
// GET LOW QUANTITY PRODUCTS
// ==========================================

exports.getLowQuantityProducts = asyncHandler(async (req, res) => {

    const limit = Number(req.query.limit ?? 50);

    if (!Number.isFinite(limit) || limit < 0) {
        return res.status(400).json({
            success: false,
            message: 'Quantity limit must be zero or greater.'
        });
    }

    const products = await getProductModel(req).find({
        quantity: {
            $lt: limit
        }
    });

    res.json({
        success: true,
        count: products.length,
        data: products
    });

});


// ==========================================
// GET PRODUCTS BY FIRM
// ==========================================

exports.getByFirm = asyncHandler(async (req, res) => {

    const firm = req.params.firmName.trim();

    const products = await getProductModel(req).find({
        firmName: new RegExp(
            `^${escapeRegex(firm)}$`,
            'i'
        )
    });

    res.json({
        success: true,
        count: products.length,
        data: products
    });

});


// ==========================================
// DELETE EXPIRED PRODUCTS
// ==========================================

exports.deleteExpiredProducts = asyncHandler(async (req, res) => {

    const result = await getProductModel(req).deleteMany({
        expiryDate: {
            $lt: new Date()
        }
    });

    res.json({
        success: true,
        deletedCount: result.deletedCount
    });

});


// ==========================================
// UPDATE FIRM PRODUCT PRICE
// ==========================================

exports.updateFirmPrice = asyncHandler(async (req, res) => {

    const firm = req.params.firmName.trim();
    const price = Number(req.body.price);

    if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
            success: false,
            message: 'Provide a valid non-negative price.'
        });
    }

    const result = await getProductModel(req).updateMany(

        {
            firmName: new RegExp(
                `^${escapeRegex(firm)}$`,
                'i'
            ),

            ...(req.body.productName
                ? {
                    productName: new RegExp(
                        escapeRegex(req.body.productName),
                        'i'
                    )
                }
                : {})
        },

        {
            $set: { price }
        }

    );

    res.json({
        success: true,
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount
    });

});


// ==========================================
// ESCAPE REGULAR EXPRESSION CHARACTERS
// ==========================================

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}