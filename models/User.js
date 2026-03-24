const mongoose = require("mongoose");

// 🔹 Transaction Schema
const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Cash", "Online"],
      required: true,
    },

    date: {
      type: String,
      required: true,
    },

    desc: {
      type: String,
      required: true,
      trim: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    // 🔥 NEW: total notes count
    totalCount: {
      type: Number,
      default: 0,
    },

    // 🔥 NEW: notes breakdown (2000, 500, etc.)
    notes: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true }
);

// 🔹 User Schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    // 🔥 Transactions
    transactions: [transactionSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);