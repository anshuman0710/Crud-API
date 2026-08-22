const express = require("express");

const router = express.Router();
const { getPublicInfo } = require("../controllers/accessController");

router.get("/info", getPublicInfo);

module.exports = router;
