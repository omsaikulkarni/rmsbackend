const express = require("express");
const router = express.Router();
const menuController = require("../controllers/menuController");
const authMiddleware = require("../middleware/authMiddleware");
const { menuValidationRules, validateRequest } = require("../utils/validators");

// Depending on requirements, we can restrict POST/PUT/DELETE to Admin using a role middleware.
// For now, we secure the modification routes with authMiddleware.

router.get("/", menuController.getMenu);
router.post("/", authMiddleware, menuValidationRules(), validateRequest, menuController.createMenuItem);
router.put("/:id", authMiddleware, menuController.updateMenuItem);
router.delete("/:id", authMiddleware, menuController.deleteMenuItem);

module.exports = router;
