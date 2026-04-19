const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const supabase = require('../db/supabase');
const { JWT_SECRET } = require('../middleware/auth');
const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Thiếu thông tin' });
  try {
    const { data: user, error } = await supabase
      .from('users').select('*').eq('username', username).single();
    console.log('🔍 Login attempt - username:', username);
    console.log('🔍 User found:', user);
    if (error || !user) {
      console.log('❌ User not found:', error);
      return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu' });
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    console.log('🔑 Password valid:', valid);
    if (!valid) {
      console.log('❌ Password mismatch');
      return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu' });
    }
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
      JWT_SECRET, { expiresIn: '12h' }
    );
    res.json({ token, user: { id: user.id, username: user.username, role: user.role, full_name: user.full_name } });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

module.exports = router;
