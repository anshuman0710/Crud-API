const express = require("express");

const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
    getProtectedProfile,
    getProtectedDashboard
} = require("../controllers/accessController");

router.get("/profile", authMiddleware, getProtectedProfile);
router.get("/dashboard", authMiddleware, getProtectedDashboard);

module.exports = router;
