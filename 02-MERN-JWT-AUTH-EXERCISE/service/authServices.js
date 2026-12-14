const User = require("../model/userSchema");

const registerUser = async (userData = {}) => {
  const email = typeof userData.email === "string"
    ? userData.email.toLowerCase().trim()
    : userData.email;

  if (email) {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      const error = new Error("Email already exists");
      error.statusCode = 409;
      throw error;
    }
  }

  const user = new User({
    name: userData.name,
    email,
    password: userData.password,
    age: userData.age,
    role: "USER"
  });

  return await user.save();
};

const findUserByEmail = async (email) => {
  return User.findOne({
    email: email.toLowerCase().trim()
  }).select("+password");
};

const validatePassword = async (user, password) => {
  return user.comparePassword(password);
};

module.exports = {
  registerUser,
  findUserByEmail,
  validatePassword
};
