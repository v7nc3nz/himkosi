import mongoose from 'mongoose';

// Disable buffering to prevent timeouts
mongoose.set('bufferCommands', false);
mongoose.set('bufferMaxEntries', 0);

const run = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect('mongodb://127.0.0.1:27017/himkosi');
    console.log('✅ Connected to MongoDB');

    // Define schemas directly (avoid import issues)
    const userSchema = new mongoose.Schema({
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      passwordHash: { type: String, required: true },
      role: { type: String, enum: ['customer','admin'], default: 'customer' }
    }, { timestamps: true });

    const menuItemSchema = new mongoose.Schema({
      name: { type: String, required: true },
      description: { type: String, default: '' },
      price: { type: Number, required: true },
      category: { type: String, required: true },
      available: { type: Boolean, default: true }
    }, { timestamps: true });

    // Hash password function
    userSchema.statics.hashPassword = async function(password) {
      const bcrypt = await import('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      return bcrypt.hash(password, salt);
    };

    const User = mongoose.model('User', userSchema);
    const MenuItem = mongoose.model('MenuItem', menuItemSchema);

    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await MenuItem.deleteMany({});
    console.log('✅ Data cleared');

    console.log('👤 Creating admin user...');
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@himkosi.local',
      passwordHash: await User.hashPassword('Admin@12345'),
      role: 'admin'
    });
    console.log('✅ Admin created:', admin.email);

    console.log('🍽️  Creating menu items...');
    const menuItems = [
      { name: 'Veg Thali', description: 'Complete vegetarian meal', price: 199, category: 'Meals', available: true },
      { name: 'Chicken Curry', description: 'Spicy chicken curry', price: 249, category: 'Non-Veg', available: true },
      { name: 'Paneer Tikka', description: 'Grilled cottage cheese', price: 179, category: 'Starters', available: true },
      { name: 'Chicken Biryani', description: 'Aromatic rice with chicken', price: 299, category: 'Rice', available: true },
      { name: 'Dal Makhani', description: 'Creamy black lentils', price: 159, category: 'Curry', available: true },
      { name: 'Butter Naan', description: 'Fresh tandoor bread', price: 49, category: 'Bread', available: true }
    ];

    const items = await MenuItem.insertMany(menuItems);
    console.log(`✅ Created ${items.length} menu items`);

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📋 Login Details:');
    console.log('👤 Email: admin@himkosi.local');
    console.log('🔑 Password: Admin@12345');
    console.log('\n🚀 Ready to start the application!');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('📤 Disconnected from MongoDB');
  }
};

run();
