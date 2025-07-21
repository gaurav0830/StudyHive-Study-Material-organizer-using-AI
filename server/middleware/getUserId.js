// middleware/getUserId.js
module.exports = (req, res, next) => {
    const user = req.user || req.session.user;
    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    req.userId = user._id;
    next();
  };
  