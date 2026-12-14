const express = require("express");
const router = express.Router();

const {
  getUsers,
  getUser,
  updateUserProfile,
  removeUser
} = require("../controller/userController");

const {
  protect,
  authorizeAdmin
} = require("../middleware/authMiddleware");

router.get("/", protect, authorizeAdmin, getUsers);
router.get("/:id", protect, getUser);
router.patch("/:id", protect, updateUserProfile);
router.delete("/:id", protect, authorizeAdmin, removeUser);

module.exports = router;
