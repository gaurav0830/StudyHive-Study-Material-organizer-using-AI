const express =  require('express');
const bcrypt = require('bcryptjs');
const userdb = require('../Model/userSchema');
const router = express.Router();

router.post('/register',async (req,res) => {
    const {displayName,email, password } = req.body;
    try {
        const userExists = await userdb.findOne({email});
        if(userExists) return res.status(400).json({message: "user already exists"});

        const hashedPassword = await bcrypt.hash(password,12);
        const newUser = new userdb({ displayName,email,password: hashedPassword });
        await newUser.save();

        res.status(201).json({ message: "User registered successfully" });
    }catch (err) {
        res.status(500).json({ message: "Registration failed", error: err.message });
    }
});

router.put('/users/:id', async (req, res) => {
  const { id } = req.params;
  const { displayName, email, role } = req.body;

  try {
    const updatedUser = await userdb.findByIdAndUpdate(
      id,
      { displayName, email, role },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'User updated successfully', user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: 'Update failed', error: err.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedUser = await userdb.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed', error: err.message });
  }
});

module.exports = router;