require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Food = require('../models/Food');
const { Category, Coupon } = require('../models/index');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/food-india');
  console.log('Connected to MongoDB');
};

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Restaurant.deleteMany({}),
    Food.deleteMany({}),
    Category.deleteMany({}),
    Coupon.deleteMany({}),
  ]);

  console.log('Cleared existing data');

  // Seed categories
  const categories = await Category.insertMany([
    { name: 'Biryani', slug: 'biryani', icon: '🍛', sortOrder: 1 },
    { name: 'Pizza', slug: 'pizza', icon: '🍕', sortOrder: 2 },
    { name: 'Burger', slug: 'burger', icon: '🍔', sortOrder: 3 },
    { name: 'Chinese', slug: 'chinese', icon: '🥡', sortOrder: 4 },
    { name: 'South Indian', slug: 'south-indian', icon: '🥘', sortOrder: 5 },
    { name: 'North Indian', slug: 'north-indian', icon: '🍲', sortOrder: 6 },
    { name: 'Desserts', slug: 'desserts', icon: '🍰', sortOrder: 7 },
    { name: 'Beverages', slug: 'beverages', icon: '🥤', sortOrder: 8 },
    { name: 'Fast Food', slug: 'fast-food', icon: '🌮', sortOrder: 9 },
    { name: 'Healthy', slug: 'healthy', icon: '🥗', sortOrder: 10 },
  ]);

  // Seed users
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@foodindia.com',
    password: 'Admin@123',
    role: 'admin',
    isVerified: true,
    phone: '9999999999',
  });

  const restaurantOwner = await User.create({
    name: 'Rahul Sharma',
    email: 'restaurant@foodindia.com',
    password: 'Restaurant@123',
    role: 'restaurant_owner',
    isVerified: true,
    phone: '9876543210',
  });

  const customer = await User.create({
    name: 'Priya Singh',
    email: 'customer@foodindia.com',
    password: 'Customer@123',
    role: 'customer',
    isVerified: true,
    phone: '9876543211',
    wallet: { balance: 500 },
  });

  const deliveryPartner = await User.create({
    name: 'Ravi Kumar',
    email: 'delivery@foodindia.com',
    password: 'Delivery@123',
    role: 'delivery_partner',
    isVerified: true,
    phone: '9876543212',
  });

  // Seed restaurants
  const restaurantsData = [
    {
      owner: restaurantOwner._id,
      name: 'Spice Garden',
      description: 'Authentic Indian cuisine with a modern twist. Famous for biryanis and curries.',
      cuisines: ['North Indian', 'Biryani', 'Mughlai'],
      address: { addressLine1: '12 Park Street', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', lat: 19.0760, lng: 72.8777 },
      contact: { phone: '022-12345678', email: 'spicegarden@email.com' },
      rating: 4.5,
      totalRatings: 1247,
      avgDeliveryTime: 35,
      minOrderAmount: 150,
      deliveryCharge: 40,
      freeDeliveryAbove: 400,
      isApproved: true,
      isFeatured: true,
      priceRange: 'moderate',
      tags: ['biryani', 'indian', 'spicy', 'halal'],
    },
    {
      owner: restaurantOwner._id,
      name: 'Pizza Paradise',
      description: 'Wood-fired pizzas and Italian delights. Fresh ingredients, authentic flavors.',
      cuisines: ['Pizza', 'Italian', 'Fast Food'],
      address: { addressLine1: '45 Hill Road', city: 'Mumbai', state: 'Maharashtra', pincode: '400050', lat: 19.0560, lng: 72.8190 },
      contact: { phone: '022-87654321' },
      rating: 4.2,
      totalRatings: 892,
      avgDeliveryTime: 25,
      minOrderAmount: 200,
      deliveryCharge: 35,
      freeDeliveryAbove: 500,
      isApproved: true,
      isFeatured: true,
      isPureVeg: false,
      priceRange: 'moderate',
    },
    {
      owner: restaurantOwner._id,
      name: 'Dosa Delight',
      description: 'Authentic South Indian breakfast and meals. Best crispy dosas in the city!',
      cuisines: ['South Indian', 'Healthy'],
      address: { addressLine1: '8 Gandhi Road', city: 'Bangalore', state: 'Karnataka', pincode: '560001', lat: 12.9716, lng: 77.5946 },
      rating: 4.7,
      totalRatings: 2103,
      avgDeliveryTime: 20,
      minOrderAmount: 100,
      deliveryCharge: 25,
      freeDeliveryAbove: 300,
      isApproved: true,
      isPureVeg: true,
      priceRange: 'budget',
      tags: ['veg', 'south-indian', 'breakfast'],
    },
    {
      owner: restaurantOwner._id,
      name: 'Dragon House',
      description: 'Authentic Chinese and Asian cuisine. Dim sums, noodles and more!',
      cuisines: ['Chinese', 'Asian', 'Thai'],
      address: { addressLine1: '23 Nehru Street', city: 'Delhi', state: 'Delhi', pincode: '110001', lat: 28.6139, lng: 77.2090 },
      rating: 4.1,
      totalRatings: 654,
      avgDeliveryTime: 40,
      minOrderAmount: 250,
      deliveryCharge: 50,
      freeDeliveryAbove: 600,
      isApproved: true,
      priceRange: 'expensive',
    },
    {
      owner: restaurantOwner._id,
      name: 'Burger Barn',
      description: 'Juicy gourmet burgers made with 100% fresh ingredients. Your burger, your way!',
      cuisines: ['Burger', 'Fast Food', 'American'],
      address: { addressLine1: '67 MG Road', city: 'Pune', state: 'Maharashtra', pincode: '411001', lat: 18.5204, lng: 73.8567 },
      rating: 4.3,
      totalRatings: 1156,
      avgDeliveryTime: 30,
      minOrderAmount: 150,
      deliveryCharge: 30,
      freeDeliveryAbove: 400,
      isApproved: true,
      isFeatured: true,
      priceRange: 'moderate',
    },
  ];

  const restaurants = await Restaurant.insertMany(restaurantsData);

  // Seed foods for Spice Garden
  const spiceGardenFoods = [
    { name: 'Chicken Biryani', description: 'Fragrant basmati rice with tender chicken, slow-cooked in aromatic spices', price: 280, category: categories[0]._id, isVeg: false, isBestseller: true, isSpicy: true, tags: ['bestseller', 'must-try'] },
    { name: 'Veg Biryani', description: 'Aromatic biryani with seasonal vegetables and saffron', price: 220, category: categories[0]._id, isVeg: true, isBestseller: true },
    { name: 'Butter Chicken', description: 'Creamy tomato-based curry with tender chicken pieces', price: 320, category: categories[5]._id, isVeg: false, isBestseller: true },
    { name: 'Dal Makhani', description: 'Slow-cooked black lentils in rich butter and cream sauce', price: 180, category: categories[5]._id, isVeg: true },
    { name: 'Garlic Naan', description: 'Soft flatbread baked in tandoor with garlic and butter', price: 60, category: categories[5]._id, isVeg: true },
    { name: 'Paneer Tikka', description: 'Grilled cottage cheese with spices and peppers', price: 240, category: categories[5]._id, isVeg: true, isBestseller: true },
    { name: 'Gulab Jamun', description: 'Deep-fried milk dumplings soaked in rose-flavored sugar syrup', price: 80, category: categories[6]._id, isVeg: true },
    { name: 'Mango Lassi', description: 'Fresh mango blended with yogurt and a hint of cardamom', price: 80, category: categories[7]._id, isVeg: true },
  ];

  for (const food of spiceGardenFoods) {
    await Food.create({ ...food, restaurant: restaurants[0]._id, rating: 4.0 + Math.random() * 0.9 });
  }

  // Seed foods for Pizza Paradise
  const pizzaFoods = [
    { name: 'Margherita Pizza', description: 'Classic tomato sauce, fresh mozzarella, basil', price: 320, category: categories[1]._id, isVeg: true, isBestseller: true },
    { name: 'Pepperoni Pizza', description: 'Loaded with spicy pepperoni and mozzarella', price: 380, category: categories[1]._id, isVeg: false, isBestseller: true },
    { name: 'Paneer Tikka Pizza', description: 'Indian fusion pizza with marinated paneer and peppers', price: 350, category: categories[1]._id, isVeg: true },
    { name: 'Garlic Bread', description: 'Toasted bread with garlic butter and herbs', price: 140, category: categories[8]._id, isVeg: true },
    { name: 'Pasta Arrabbiata', description: 'Penne pasta in spicy tomato sauce', price: 280, category: categories[1]._id, isVeg: true, isSpicy: true },
  ];

  for (const food of pizzaFoods) {
    await Food.create({ ...food, restaurant: restaurants[1]._id, rating: 4.0 + Math.random() * 0.9 });
  }

  // Seed coupons
  await Coupon.insertMany([
    {
      code: 'WELCOME50',
      title: '50% off on first order',
      description: 'Welcome to Food India! Get 50% off on your first order',
      type: 'percentage',
      value: 50,
      maxDiscount: 100,
      minOrderAmount: 200,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      perUserLimit: 1,
      applicableOn: 'new_users',
      color: '#FF6B35',
    },
    {
      code: 'FLAT100',
      title: '₹100 flat off',
      description: 'Get ₹100 off on orders above ₹500',
      type: 'flat',
      value: 100,
      minOrderAmount: 500,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      color: '#4CAF50',
    },
    {
      code: 'FREEDEL',
      title: 'Free Delivery',
      description: 'Free delivery on any order above ₹300',
      type: 'free_delivery',
      value: 0,
      minOrderAmount: 300,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      color: '#2196F3',
    },
    {
      code: 'WEEKEND30',
      title: '30% Weekend Special',
      description: '30% off on weekends, up to ₹150',
      type: 'percentage',
      value: 30,
      maxDiscount: 150,
      minOrderAmount: 300,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      color: '#9C27B0',
    },
  ]);

  console.log('\n✅ Database seeded successfully!\n');
  console.log('Demo Accounts:');
  console.log('─────────────────────────────────');
  console.log('Admin:      admin@foodindia.com     / Admin@123');
  console.log('Restaurant: restaurant@foodindia.com / Restaurant@123');
  console.log('Customer:   customer@foodindia.com   / Customer@123');
  console.log('Delivery:   delivery@foodindia.com   / Delivery@123');
  console.log('─────────────────────────────────\n');

  await mongoose.disconnect();
  process.exit(0);
};

seedData().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
