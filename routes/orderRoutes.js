const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

// =========================
// CREATE ORDER
// =========================
router.post("/", orderController.createOrder);

// 🔥 IMPORTANT (FIRST ADD THIS)
router.get("/table-all/:tableNumber", orderController.getOrdersByTable);

// =========================
// GET ALL ORDERS
// =========================
router.get("/", orderController.getOrders);

// =========================
// UPDATE STATUS
// =========================
router.put("/:id/status", orderController.updateOrderStatus);

// =========================
// UPDATE TABLE
// =========================
//router.put("/:id/table", orderController.updateTableNumber);

module.exports = router;