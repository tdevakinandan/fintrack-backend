const mongoose = require("mongoose");
const User = require("../models/User");

//////////////////////////////////////////////////////////
// ✅ CLEAN NOTES (ONLY NON-ZERO VALUES)
//////////////////////////////////////////////////////////
const normalizeNotes = (notes = {}) => {
  const cleanedNotes = {};

  Object.entries(notes).forEach(([key, value]) => {
    const count = Number(value);
    if (count > 0) {
      cleanedNotes[key] = count;
    }
  });

  return cleanedNotes;
};

//////////////////////////////////////////////////////////
// ✅ CALCULATE TOTAL AMOUNT
//////////////////////////////////////////////////////////
const calculateTotalAmount = (notes) => {
  let total = 0;

  Object.entries(notes).forEach(([note, count]) => {
    total += Number(note) * Number(count);
  });

  return total;
};

//////////////////////////////////////////////////////////
// ✅ CALCULATE TOTAL COUNT
//////////////////////////////////////////////////////////
const calculateTotalCount = (notes) => {
  let total = 0;

  Object.values(notes).forEach((count) => {
    total += Number(count);
  });

  return total;
};

//////////////////////////////////////////////////////////
// ➕ ADD TRANSACTION
//////////////////////////////////////////////////////////
exports.addTransaction = async (req, res) => {
  try {
    console.log("📥 Incoming Data:", req.body); // 🔥 DEBUG

    const { userId, type, date, desc, amount, notes } = req.body;

    // 🔍 Validate userId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId" });
    }

    // 🔍 Required fields
    if (!userId || !date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // 🔍 Find user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    //////////////////////////////////////////////////////////
    // 🔥 CLEAN NOTES
    //////////////////////////////////////////////////////////
    const normalizedNotes = normalizeNotes(notes);

    console.log("🧾 Clean Notes:", normalizedNotes); // DEBUG

    //////////////////////////////////////////////////////////
    // 🔥 CALCULATE TOTAL AMOUNT
    //////////////////////////////////////////////////////////
    const calculatedAmount = calculateTotalAmount(normalizedNotes);

    const finalAmount =
      calculatedAmount > 0 ? calculatedAmount : Number(amount || 0);

    if (!finalAmount || finalAmount <= 0) {
      return res.status(400).json({ message: "Invalid amount" });
    }

    //////////////////////////////////////////////////////////
    // 🔥 CALCULATE TOTAL COUNT
    //////////////////////////////////////////////////////////
    const totalCount = calculateTotalCount(normalizedNotes);

    //////////////////////////////////////////////////////////
    // ✅ CREATE TRANSACTION OBJECT
    //////////////////////////////////////////////////////////
    const transaction = {
      type: type || "Cash",
      date,
      desc: desc || "",
      amount: finalAmount,
      totalCount,
      notes: normalizedNotes
    };

    console.log("💾 Saving Transaction:", transaction); // DEBUG

    //////////////////////////////////////////////////////////
    // 💾 SAVE TO DB
    //////////////////////////////////////////////////////////
    user.transactions.push(transaction);

    await user.save();

    //////////////////////////////////////////////////////////
    // ✅ RESPONSE
    //////////////////////////////////////////////////////////
    res.status(200).json({
      message: "Transaction added successfully",
      data: transaction
    });

  } catch (err) {
    console.log("❌ Add Transaction Error:", err);
    res.status(500).json({
      message: "Server Error",
      error: err.message
    });
  }
};

//////////////////////////////////////////////////////////
// 📥 GET TRANSACTIONS
//////////////////////////////////////////////////////////
exports.getTransactions = async (req, res) => {
  try {
    const { userId } = req.params;

    // 🔍 Validate userId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 🔥 SORT LATEST FIRST
    const sortedTransactions = user.transactions.sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    res.status(200).json(sortedTransactions);

  } catch (err) {
    console.log("❌ Fetch Error:", err);
    res.status(500).json({
      message: "Server Error",
      error: err.message
    });
  }
};