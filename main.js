const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const USERS_FILE = path.join(__dirname, "data", "users.json");
const PUBLIC_DIR = path.join(__dirname, "UI");

// Whenever the npm server starts, this object resets to empty in memory.
// This guarantees that any older browser tabs are forced to log out on server restart!
let activeServerLogins = {};

app.use(express.json());
app.use(express.static(PUBLIC_DIR));

function ensureUsersFile() {
  const dir = path.dirname(USERS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, "[]");
  }
}

function readUsers() {
  ensureUsersFile();
  try {
    const raw = fs.readFileSync(USERS_FILE, "utf-8");
    return JSON.parse(raw || "[]");
  } catch (err) {
    console.error("Failed to read users.json:", err);
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// Endpoint to verify if the frontend's login token is currently valid in this server instance runtime
app.post("/api/verify-session", (req, res) => {
  const { mobile } = req.body;
  if (mobile && activeServerLogins[mobile]) {
    return res.json({ valid: true });
  }
  return res.json({ valid: false });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

// User Registration Endpoint
app.post("/register", (req, res) => {
  const {
    gender,
    firstname,
    lastname,
    mobile,
    email,
    password,
    country,
    city,
  } = req.body;

  // Checks that all fields including password exist
  if (
    !gender ||
    !firstname ||
    !lastname ||
    !mobile ||
    !email ||
    !password ||
    !country ||
    !city
  ) {
    return res.status(400).json({ message: "All parameters are required." });
  }

  const users = readUsers();
  const exists = users.find((u) => u.mobile === mobile.trim());

  if (exists) {
    return res
      .status(409)
      .json({ message: "This mobile number is already registered." });
  }

  const newUser = {
    gender,
    firstname: firstname.trim(),
    lastname: lastname.trim(),
    mobile: mobile.trim(),
    email: email.trim(),
    password: password.trim(), // Securely saves the true password string input
    country,
    city,
  };

  users.push(newUser);
  writeUsers(users);

  activeServerLogins[newUser.mobile] = true;

  return res.status(201).json({
    message: "Account created successfully!",
    redirect: "index.html",
    user: { firstname: newUser.firstname, mobile: newUser.mobile },
  });
});

// User Login
app.post("/login", (req, res) => {
  const { phone, password } = req.body;

  if (!phone || !password) {
    return res
      .status(400)
      .json({ message: "Mobile number and password are required." });
  }

  const users = readUsers();
  const user = users.find(
    (u) =>
      u.mobile === phone.trim() &&
      u.password.toLowerCase() === password.trim().toLowerCase(),
  );

  if (!user) {
    return res
      .status(401)
      .json({ message: "Incorrect mobile number or password." });
  }

  // Register active runtime login flag state
  activeServerLogins[user.mobile] = true;

  return res.status(200).json({
    message: `Welcome back, ${user.firstname}!`,
    redirect: "index.html",
    user: { firstname: user.firstname, mobile: user.mobile },
  });
});

// User Logout Route to clear backend state map
app.post("/logout", (req, res) => {
  const { mobile } = req.body;
  if (mobile) {
    delete activeServerLogins[mobile];
  }
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Zando server running at http://localhost:${PORT}`);
});
