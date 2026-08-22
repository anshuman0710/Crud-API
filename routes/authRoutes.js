const express = require("express");

const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
    signUp,
    login,
    logout
} = require("../controllers/authController");

router.post("/signup", signUp);
router.post("/login", login);
router.post("/logout", authMiddleware, logout);

module.exports = router;
