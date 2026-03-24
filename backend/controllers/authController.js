const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { supabase } = require('../db');

exports.login = async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email);
    
    if (error) throw error;
    if (!users || users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = users[0];
    const match = await bcrypt.compare(password, user.password);
    
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name }, 
      process.env.JWT_SECRET, 
      { expiresIn: '24h' }
    );
    
    res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email } });
  } catch (error) {
    console.error("Database Error:", error.message);
    res.status(500).json({ error: 'Database connection failed' });
  }
};

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const { data: alreadyExists, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email);
    
    if (checkError) throw checkError;
    if (alreadyExists && alreadyExists.length > 0) {
      return res.status(400).json({ error: 'Email already in use' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role || 'student';
    
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert([{ name, email, password: hashedPassword, role: userRole }])
      .select('id, name, email, role');

    if (insertError) throw insertError;

    const user = newUser[0];
    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.status(201).json({ token, user });
  } catch (error) {
    console.error("Database Error:", error.message);
    res.status(500).json({ error: 'Registration failed' });
  }
};
