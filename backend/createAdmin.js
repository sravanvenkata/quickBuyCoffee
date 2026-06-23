require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI);
  
  const hashedPassword = await bcrypt.hash('naruto', 10);
  const admin = new User({
    username: 'sravan',
    email: 'vsravang@gmail.com',
    password: hashedPassword,
    role: 'admin'
  });
  
  await admin.save();
  console.log('Admin created');
  await mongoose.connection.close();
}

createAdmin();