const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController");
const {
  addTransaction,
  getTransactions
} = require("../controllers/accountController");

// 🔐 Auth Routes
router.post("/register", register);
router.post("/login", login);

// 💰 Accounts Routes
router.post("/transactions", addTransaction);   // 🔥 better naming
router.get("/transactions/:userId", getTransactions);

module.exports = router;