const User = require("../model/userSchema");

const getAllUsers = async () => {
  return User.find();
};

const getUserById = async (id) => {
  return User.findById(id);
};

const updateUser = async (id, updateData) => {
  const user = await User.findById(id);

  if (!user) return null;

  Object.keys(updateData).forEach((field) => {
    user[field] = updateData[field];
  });

  return await user.save();
};

const deleteUser = async (id) => {
  return User.findByIdAndDelete(id);
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
};
