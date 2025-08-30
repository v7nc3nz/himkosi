import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './src/models/User.js';

const repairUsers = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/himkosi');
    console.log('Connected!');

    // Find users without passwords
    const corruptedUsers = await User.find({
      $or: [
        { password: { $exists: false } },
        { password: null },
        { password: '' }
      ]
    });

    console.log(`🔍 Found ${corruptedUsers.length} users without passwords`);

    for (const user of corruptedUsers) {
      console.log(`\n🔧 Fixing user: ${user.email}`);

      // Assign default password based on role
      let defaultPassword;
      if (user.role === 'admin' || user.email.includes('admin')) {
        defaultPassword = 'admin123';
        user.role = 'admin'; // Ensure admin role
      } else {
        defaultPassword = 'customer123';
        user.role = 'customer';
      }

      const hashedPassword = await bcrypt.hash(defaultPassword, 12);

      // Update the user
      await User.findByIdAndUpdate(user._id, {
        password: hashedPassword,
        role: user.role
      });

      console.log(`✅ Fixed: ${user.email} - Role: ${user.role} - Password: ${defaultPassword}`);
    }

    if (corruptedUsers.length === 0) {
      console.log('🎉 No corrupted users found - all users have passwords!');
    } else {
      console.log(`\n🎯 Fixed login credentials:`);
      for (const user of corruptedUsers) {
        const pwd = user.role === 'admin' || user.email.includes('admin') ? 'admin123' : 'customer123';
        console.log(`   ${user.email} / ${pwd}`);
      }
    }

    process.exit(0);
  } catch (e) {
    console.error('❌ Error:', e.message);
    process.exit(1);
  }
};

repairUsers();
