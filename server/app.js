require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
require("./db/conn");
const PORT = 6005;
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const File = require("./Model/fileSchema");
const Folder = require("./Model/folderSchema");
const session = require("express-session");
const passport = require("passport");
const OAuth2Strategy = require("passport-google-oauth2").Strategy;
const userdb = require("./Model/userSchema");
const FileFolder = require("./Model/FileFolder");
const folderRoutes = require("./routes/folderRoutes");
const authRoutes = require("./routes/auth");
const searchRoutes = require("./routes/search");
const favoriteRoutes = require("./routes/favorite");
const fileRoutes = require("./routes/fileRoutes");
const shareLink = require("./routes/shareAccess");
const shareFile = require("./routes/sharefile");
const filters = require("./routes/filter");
const adminRoutes = require('./routes/adminRoutes');
const SystemSetting = require('./routes/settings');
const answerGeneratorRoute = require("./routes/answerGenerator");
const folderContentsRoutes = require("./routes/folderContentsRoutes");

const clientid =
  "648524662657-0r1jjaa3n8jju7fpmsfs9v1v08b8u30e.apps.googleusercontent.com";
const clientsecret = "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";

app.use(
  cors({
    origin: ["http://localhost:5174"],
    method: "GET,POST,PUT,DELETE",
    credentials: true,
  })
);
app.use(express.json());

// setup session
app.use(
  session({
    secret: "Gau@6544130830",
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false },
  })
);

// setup passport
app.use(passport.initialize());
app.use(passport.session());

// Inject req.session.user into req.user if not present (for manual login support)
app.use((req, res, next) => {
  if (!req.user && req.session && req.session.user) {
    req.user = req.session.user;
  }
  next();
});

passport.use(
  new OAuth2Strategy(
    {
      clientID: clientid,
      clientSecret: clientsecret,
      callbackURL: "/auth/google/callback",
      scope: ["profile", "email"],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await userdb.findOne({ googleId: profile.id });

        if (!user) {
          user = new userdb({
            googleId: profile.id,
            displayName: profile.displayName,
            email: profile.emails[0].value,
            image: profile.photos[0].value,
          });
          await user.save();
        }
        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await userdb.findById(id);
    done(null, user); // Attach full user to req.user
  } catch (err) {
    done(err);
  }
});

// initial google auth login
app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    successRedirect: "http://localhost:5174",
    failureRedirect: "http://localhost:5174/login",
  })
);

app.get("/login/success", async (req, res) => {
  const sessionUser = req.user || req.session.user;

  if (sessionUser && sessionUser._id) {
    try {
      // ✅ Fetch the latest user info from DB
      const freshUser = await userdb.findById(sessionUser._id);

      if (!freshUser) {
        return res.status(404).json({ message: "User not found" });
      }

      req.session.user = freshUser; // optional: update session with fresh data
      req.session.userId = freshUser._id;

      res.status(200).json({
        message: "User Logged In",
        user: {
          _id: freshUser._id,
          displayName: freshUser.displayName,
          email: freshUser.email,
          role: freshUser.role,
          createdAt: freshUser.createdAt,
          image:
            freshUser.image ||
            "https://ui-avatars.com/api/?name=User&background=6F1AB6&color=fff",
        },
      });
    } catch (err) {
      console.error("Failed to fetch user:", err);
      res.status(500).json({ message: "Server error" });
    }
  } else {
    res.status(401).json({ message: "Not Authorized" });
  }
});


app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email/Username and password are required" });
    }

    const user = await userdb.findOne({
      $or: [
        { email: email },
        { displayName: email } // if username is stored in `displayName`
      ]
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid email/username or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email/username or password" });
    }

    req.session.user = user;
    req.session.userId = user._id;

    res.status(200).json({
      message: "Login successful",
      user: {
        _id: user._id,
        displayName: user.displayName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});


app.get("/logout", (req, res, next) => {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    res.redirect("http://localhost:5174");
  });
});

app.get("/users", async (req, res) => {
  try {
    const users = await userdb.find();
    res.status(200).json({ users });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Error fetching users" });
  }
});

app.get("/user-info", async (req, res) => {
  // Check if authenticated via Passport req.user or session user
  if (!req.user && !(req.session && req.session.user)) {
    return res.status(401).json({ message: "Not Authorized" });
  }

  const user = req.user || (req.session && req.session.user);

  if (!user || !user.email) {
    return res.status(401).json({ message: "Not Authorized" });
  }

  res.status(200).json({ email: user.email });
});

app.delete("/delete-account", async (req, res) => {
  const { email } = req.body;

  try {
    const user = await userdb.findOneAndDelete({ email });

    if (!user) {
      return res.status(400).json({ message: "user not found" });
    }

    req.logout((err) => {
      if (err) return res.status(500).json({ message: "Logout failed" });
      res.status(200).json({ message: "Account deleted successfully" });
    });
  } catch (error) {
    console.error("Error deleting account:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Express route to handle profile updates
app.put("/update-profile", async (req, res) => {
  try {
    console.log("🔧 Incoming PUT /update-profile");
    console.log("📦 Body:", req.body);
    console.log("🧑 Session User:", req.session.user);

    const { displayName, email, role } = req.body;

    if (!displayName || !email || !role) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const userId = req.session?.user?._id;
    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const updatedUser = await userdb.findByIdAndUpdate(
      userId,
      { displayName, email, role },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // Update session
    req.session.user = {
      _id: updatedUser._id,
      displayName: updatedUser.displayName,
      email: updatedUser.email,
      role: updatedUser.role,
    };

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("❌ Error in /update-profile:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
});


// POST /api/files/:fileId/collaborate

app.post("/api/files/:fileId/collaborate", async (req, res) => {
  if (!req.user && !req.session.user) {
    return res.status(401).json({ message: "User not authenticated" });
  }

  const { fileId } = req.params;
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    // Find the user you're sharing the file with
    const user = await userdb.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Find the file
    const file = await File.findById(fileId);
    if (!file) return res.status(404).json({ message: "File not found" });

    // Avoid duplicate sharing
    const alreadySharedWithUser = user.sharedFiles.includes(fileId);
    const alreadyInFileSharedWith = file.sharedWith.includes(email);

    if (alreadySharedWithUser && alreadyInFileSharedWith) {
      return res
        .status(200)
        .json({ message: "File is already shared with this user" });
    }

    // Update user's sharedFiles
    if (!alreadySharedWithUser) {
      user.sharedFiles.push(fileId);
      await user.save();
    }

    // Update file's sharedWith
    if (!alreadyInFileSharedWith) {
      file.sharedWith.push(email);
      await file.save();
    }

    res.status(200).json({ message: "File successfully shared with user" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/folders/all", async (req, res) => {
  console.log("🔥 Hit GET /api/folder/all");
  console.log("👤 req.user:", req.user);
  console.log("📦 req.session.user:", req.session?.user);

  const userId = req.user?._id || req.session?.user?._id;
  console.log("🧪 userId type:", typeof userId);

  if (!userId) {
    return res.status(400).json({ message: "Missing user" });
  }

  if (typeof userId === "string" && !mongoose.Types.ObjectId.isValid(userId)) {
    return res
      .status(400)
      .json({ message: "Invalid ObjectId", received: userId });
  }

  try {
    const folders = await Folder.find({ user: userId });
    res.json(folders);
  } catch (err) {
    console.error("❌ Error fetching folders:", err);
    res.status(500).json({ message: "Failed to fetch folders" });
  }
});

app.use("/api/folder/contents", folderContentsRoutes);
app.use("/api", authRoutes);
app.use("/", searchRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/folder", folderRoutes);
app.use("/api/file", fileRoutes);
app.use("/api/sharelink", shareLink);
app.use("/api/shareFile", shareFile);
app.use("/api/filter", filters);
app.use(adminRoutes);
app.use('/api', SystemSetting);
app.use("/api", answerGeneratorRoute);

app.use('/uploads', express.static('uploads'));

app.listen(PORT, () => {
  console.log(`server is running on port ${PORT}`);
});
