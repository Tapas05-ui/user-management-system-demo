require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/user.model');

const seedUsers = [
  {
    name: 'Super Admin',
    email: 'admin@example.com',
    password: 'Admin@123',
    role: 'admin',
    status: 'active',
  },
  {
    name: 'Manager One',
    email: 'manager@example.com',
    password: 'Manager@123',
    role: 'manager',
    status: 'active',
  },
  {
    name: 'John Doe',
    email: 'user@example.com',
    password: 'User@123',
    role: 'user',
    status: 'active',
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'User@123',
    role: 'user',
    status: 'active',
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    console.log('Cleared existing users');

    // Create admin first so we can set createdBy for others
    const admin = await User.create(seedUsers[0]);

    for (let i = 1; i < seedUsers.length; i++) {
      await User.create({ ...seedUsers[i], createdBy: admin._id, updatedBy: admin._id });
    }

    console.log('✅ Seeded users:');
    console.log('  admin@example.com / Admin@123 (admin)');
    console.log('  manager@example.com / Manager@123 (manager)');
    console.log('  user@example.com / User@123 (user)');
    console.log('  jane@example.com / User@123 (user)');

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
