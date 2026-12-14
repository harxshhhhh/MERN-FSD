const mongoose = require("mongoose");
const User = require("../model/userSchema");
const Request = require("../model/requestSchema");

const invalid = (res, message) => res.status(400).json({ success: false, message });

exports.getUsers = async (req, res, next) => {
  try {
    const data = await User.find().select("-password");
    res.json({ success: true, message: "Users fetched successfully", count: data.length, data });
  } catch (e) { next(e); }
};

exports.getUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return invalid(res, "Invalid user id");
    const data = await User.findById(id).select("-password");
    if (!data) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, message: "User fetched successfully", data });
  } catch (e) { next(e); }
};

exports.getUserRequests = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return invalid(res, "Invalid user id");
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    const data = await Request.find({ user: id }).sort({ createdAt: -1 });
    res.json({ success: true, message: "Requests fetched successfully", count: data.length, data });
  } catch (e) { next(e); }
};

exports.removeUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return invalid(res, "Invalid user id");
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.role === "ADMIN") return res.status(403).json({ success: false, message: "ADMIN account cannot be deleted" });
    const result = await Request.deleteMany({ user: id });
    await User.findByIdAndDelete(id);
    res.json({ success: true, message: "User and their requests deleted successfully", deletedRequests: result.deletedCount });
  } catch (e) { next(e); }
};
