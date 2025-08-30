// database/seed-simple.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// MongoDB connection
const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/himkosi';
        console.log('🔗 Connecting to MongoDB:', mongoUri);

        await mongoose.connect(mongoUri);
        console.log('✅ Connected to MongoDB');
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error);
        process.exit(1);
    }
};

// User Schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

// MenuItem Schema
const menuItemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    image: { type: String },
    available: { type: Boolean, default: true }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const MenuItem = mongoose.model('MenuItem', menuItemSchema);

// Seed function
const seedDatabase = async () => {
    try {
        console.log('🌱 Starting database seeding...');

        // Clear existing data
        await User.deleteMany({});
        await MenuItem.deleteMany({});
        console.log('🧹 Cleared existing data');

        // Create admin user
        const hashedPassword = await bcrypt.hash('Admin@12345', 10);
        const adminUser = new User({
            name: 'Admin User',
            email: 'admin@himkosi.local',
            password: hashedPassword,
            role: 'admin'
        });
        await adminUser.save();
        console.log('👤 Admin user created');

        // Sample menu items
        const sampleMenuItems = [
            {
                name: 'Margherita Pizza',
                description: 'Classic pizza with tomato sauce, mozzarella, and fresh basil',
                price: 299,
                category: 'Pizza',
                image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300',
                available: true
            },
            {
                name: 'Chicken Biryani',
                description: 'Aromatic basmati rice with spiced chicken and herbs',
                price: 399,
                category: 'Main Course',
                image: 'https://images.unsplash.com/photo-1563379091339-03246963d7d3?w=300',
                available: true
            },
            {
                name: 'Vegetable Burger',
                description: 'Plant-based patty with fresh vegetables and special sauce',
                price: 249,
                category: 'Burgers',
                image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=300',
                available: true
            },
            {
                name: 'Masala Chai',
                description: 'Traditional Indian spiced tea',
                price: 49,
                category: 'Beverages',
                image: 'https://images.unsplash.com/photo-1597318112874-44d5d6d1b5f1?w=300',
                available: true
            },
            {
                name: 'Chocolate Cake',
                description: 'Rich chocolate cake with creamy frosting',
                price: 199,
                category: 'Desserts',
                image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300',
                available: true
            }
        ];

        await MenuItem.insertMany(sampleMenuItems);
        console.log(`🍽️  Created ${sampleMenuItems.length} menu items`);

        console.log('✅ Database seeding completed successfully!');
        console.log('📊 Summary:');
        console.log(`   - Users: ${await User.countDocuments()}`);
        console.log(`   - Menu Items: ${await MenuItem.countDocuments()}`);

    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
        console.log('📤 Disconnected from MongoDB');
        process.exit(0);
    }
};

// Run seeding
const main = async () => {
    await connectDB();
    await seedDatabase();
};

main();
