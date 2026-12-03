const User = require("../models/User");

module.exports = async function (req, res, next) {
  if (!req.session?.userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const user = await User.findById(req.session.userId).select("_id username email role");

  if (!user) {
    return res.status(401).json({ message: "User not found" });
  }

  req.userId = user._id;
  req.user = user;
  req.userRole = user.role;
  next();
};