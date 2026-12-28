const express = require("express");
const { createLead } = require("../Controllers/leadController");

const router = express.Router();

router.post("/create", createLead);

module.exports = router;