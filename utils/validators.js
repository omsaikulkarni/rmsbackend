const { body, validationResult } = require("express-validator");

const validateRequest = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

const orderValidationRules = () => {
    return [
        body("tableNumber").notEmpty().withMessage("Table number is required").isInt(),
        body("items").isArray({ min: 1 }).withMessage("Order must have at least one item"),
        body("items.*.menuItemId").notEmpty().withMessage("Menu item ID is required"),
        body("items.*.quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1")
    ];
};

const menuValidationRules = () => {
    return [
        body("name").notEmpty().withMessage("Menu name is required"),
        body("price").isNumeric().withMessage("Price must be a valid number"),
        body("category").notEmpty().withMessage("Category is required")
    ];
};

module.exports = {
    validateRequest,
    orderValidationRules,
    menuValidationRules
};
