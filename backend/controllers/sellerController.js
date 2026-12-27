const User = require("../models/User");

const listSellers = async (req, res, next) => {
  try {
    const sellers = await User.find({ role: "seller", emailVerified: true }).select("name").sort({ name: 1 });
    res.json({ sellers });
  } catch (error) { next(error); }
};

module.exports = { listSellers };
