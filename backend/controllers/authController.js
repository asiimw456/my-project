const User = require("../models/User");
const bcrypt = require("bcrypt");

// Register
exports.register = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).json({ message: "Username already taken. Choose another one." });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hashed });

    req.session.user = { id: user._id, username: user.username };

    res.status(201).json({ message: "Registration successful", username: user.username });
  } catch (err) {
    res.status(500).json({ message: "Registration failed: " + err.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ message: "User not found. Please register first." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Wrong password. Please try again." });
    }

    req.session.user = { id: user._id, username: user.username };

    res.json({ message: "Login successful", username: user.username });
  } catch (err) {
    res.status(500).json({ message: "Login failed: " + err.message });
  }
};

// Logout
exports.logout = (req, res) => {
  req.session.destroy();
  res.json({ message: "Logged out" });
};

// Check session
exports.checkAuth = (req, res) => {
  if (req.session && req.session.user) {
    res.json(req.session.user);
  } else {
    res.status(401).json({ message: "Not authenticated" });
  }
};
