const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

// Login Route
router.post("/login", authController.login);

// Helper route for registering initial users
router.post("/register", authController.register);

module.exports = router;
