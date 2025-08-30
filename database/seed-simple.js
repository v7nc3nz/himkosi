import mongoose from 'mongoose';

const run = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect('mongodb://127.0.0.1:27017/himkosi');
    console.log('✅ Connected to MongoDB');

    // Define schemas directly
    const userSchema = new mongoose.Schema({
      name: String,
      email: String,
      passwordHash: String,
      role: { type: String, default: 'customer' }
    }, { timestamps: true });

    const menuItemSchema = new mongoose.Schema({
      name: String,
      description: String,
      price: Number,
      category: String,
      available: { type: Boolean, default: true }
    }, { timestamps: true });

    const User = mongoose.model('User', userSchema);
    const MenuItem = mongoose.model('MenuItem', menuItemSchema);

    console.log('🗑️  Clearing data...');
    await User.deleteMany({});
    await MenuItem.deleteMany({});

    console.log('👤 Creating admin user...');
    // Simple password hash (for demo - use bcrypt in production)
    const bcrypt = await import('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Admin@12345', salt);

    await User.create({
      name: 'Admin',
      email: 'admin@himkosi.local',
      passwordHash,
      role: 'admin'
    });

    console.log('🍽️  Creating menu items...');
    await MenuItem.insertMany([
      { name: 'Veg Thali', description: 'Complete vegetarian meal', price: 199, category: 'Meals' },
      { name: 'Chicken Curry', description: 'Spicy chicken curry', price: 249, category: 'Non-Veg' },
      { name: 'Paneer Tikka', description: 'Grilled cottage cheese', price: 179, category: 'Starters' },
      { name: 'Chicken Biryani', description: 'Aromatic rice dish', price: 299, category: 'Rice' },
      { name: 'Dal Makhani', description: 'Creamy black lentils', price: 159, category: 'Curry' },
      { name: 'Butter Naan', description: 'Fresh bread', price: 49, category: 'Bread' }
    ]);

    console.log('🎉 SUCCESS! Database seeded successfully!');
    console.log('📋 Admin Login:');
    console.log('   Email: admin@himkosi.local');
    console.log('   Password: Admin@12345');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('📤 Disconnected');
  }
};

run();
