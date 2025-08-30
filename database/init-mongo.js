// database/init-mongo.js
// This runs when MongoDB container starts for the first time

print('Starting MongoDB initialization...');

// Switch to himkosi database
db = db.getSiblingDB('himkosi');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.menuitems.createIndex({ "category": 1, "available": 1 });
db.orders.createIndex({ "userId": 1, "createdAt": -1 });
db.orders.createIndex({ "status": 1 });

print('MongoDB initialization completed!');
