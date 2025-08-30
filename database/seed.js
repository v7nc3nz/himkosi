import 'dotenv/config';
import mongoose from 'mongoose';
import MenuItem from '../backend/src/models/MenuItem.js';
import User from '../backend/src/models/User.js';

const run = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/himkosi';
    await mongoose.connect(uri);
    console.log('🔗 Connected to MongoDB');
    console.log('🌱 Seeding database...');

    // Clear existing data
    await MenuItem.deleteMany({});
    await User.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@himkosi.local',
      passwordHash: await User.hashPassword('Admin@12345'),
      role: 'admin'
    });
    console.log('👤 Created admin user:', admin.email);

    // Create sample menu items
    const menuItems = [
      { name: 'Veg Thali', description: 'Complete vegetarian meal with rice, dal, vegetables, and bread', price: 199, category: 'Meals', available: true },
      { name: 'Chicken Curry', description: 'Spicy chicken curry cooked in traditional Indian spices', price: 249, category: 'Non-Veg', available: true },
      { name: 'Paneer Tikka', description: 'Grilled cottage cheese cubes marinated in yogurt and spices', price: 179, category: 'Starters', available: true },
      { name: 'Chicken Biryani', description: 'Aromatic basmati rice with spiced chicken and fragrant herbs', price: 299, category: 'Rice', available: true },
      { name: 'Dal Makhani', description: 'Creamy black lentils cooked in butter and cream', price: 159, category: 'Curry', available: true },
      { name: 'Butter Naan', description: 'Fresh bread baked in tandoor and brushed with butter', price: 49, category: 'Bread', available: true },
      { name: 'Mutton Rogan Josh', description: 'Tender mutton cooked in aromatic Kashmiri spices', price: 349, category: 'Non-Veg', available: true },
      { name: 'Veg Biryani', description: 'Fragrant basmati rice with mixed vegetables and spices', price: 229, category: 'Rice', available: true },
      { name: 'Fish Curry', description: 'Fresh fish cooked in coconut milk and South Indian spices', price: 279, category: 'Non-Veg', available: true },
      { name: 'Masala Chai', description: 'Traditional Indian spiced tea', price: 29, category: 'Beverages', available: true }
    ];

    await MenuItem.insertMany(menuItems);
    console.log(`🍽️  Created ${menuItems.length} menu items`);

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`👤 Admin Email: ${admin.email}`);
    console.log('🔑 Admin Password: Admin@12345');
    console.log(`🍽️  Menu Items: ${menuItems.length}`);
    console.log('\n🚀 You can now start the application!');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('📤 Disconnected from MongoDB');
  }
};

run();