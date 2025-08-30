import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './src/models/User.js';

const fixUsers = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/himkosi');
    console.log('Connected!');

    // Delete all existing users (clean slate)
    const deleteResult = await User.deleteMany({});
    console.log(`🗑️ Deleted ${deleteResult.deletedCount} existing users`);

    // Create fresh admin user
    const hashedAdminPassword = await bcrypt.hash('admin123', 12);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@himkosi.com',
      password: hashedAdminPassword,
      role: 'admin'
    });
    console.log('✅ Admin user created:', admin.email);

    // Create fresh customer user
    const hashedCustomerPassword = await bcrypt.hash('test123', 12);
    const customer = await User.create({
      name: 'Test Customer',
      email: 'test@customer.com',
      password: hashedCustomerPassword,
      role: 'customer'
    });
    console.log('✅ Customer user created:', customer.email);

    console.log('\n🎯 Fresh login credentials:');
    console.log('👑 Admin: admin@himkosi.com / admin123');
    console.log('👤 Customer: test@customer.com / test123');

    // Verify users were created properly
    const verifyUsers = await User.find({});
    console.log('\n✅ Verification:');
    verifyUsers.forEach(user => {
      console.log(`   ${user.email} - Password: ${user.password ? 'EXISTS' : 'MISSING'} (${user.password?.length || 0} chars)`);
    });

    await mongoose.connection.close();
    console.log('\n🎉 Users fixed successfully!');
    process.exit(0);
  } catch (e) {
    console.error('❌ Error:', e.message);
    console.error(e.stack);
    process.exit(1);
  }
};

fixUsers();
