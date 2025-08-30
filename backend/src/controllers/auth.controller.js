import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import createError from 'http-errors';
import User from '../models/User.js';
import { schemas } from '../utils/validator.js';

// Get JWT secret with fallback
const getJWTSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.error('❌ JWT_SECRET not found in environment variables!');
    return 'unsafe_fallback_secret_please_set_jwt_secret_in_env';
  }
  return secret;
};

export const register = async (req, res, next) => {
  try {
    console.log('📝 Registration attempt:', req.body);

    const body = schemas.register.parse(req.body);
    console.log('✅ Registration data validated:', { name: body.name, email: body.email });

    // Check if user exists
    const exists = await User.findOne({ email: body.email });
    if (exists) {
      console.log('❌ User already exists:', body.email);
      throw createError(400, 'User already exists');
    }

    // Hash password
    console.log('🔐 Hashing password...');
    const hashedPassword = await bcrypt.hash(body.password, 12);
    console.log('✅ Password hashed, length:', hashedPassword.length);

    // Create user
    const user = await User.create({
      name: body.name,
      email: body.email,
      password: hashedPassword,
      role: body.email.includes('admin') ? 'admin' : 'customer'
    });

    console.log('✅ User created:', { id: user._id, email: user.email, role: user.role });

    // Generate token
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      getJWTSecret(),
      { expiresIn: '7d' }
    );

    console.log('✅ User registered successfully');

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (e) {
    console.error('❌ Registration error:', e.message);
    console.error('Stack:', e.stack);
    next(e);
  }
};

export const login = async (req, res, next) => {
  try {
    console.log('🔐 Login attempt with data:', req.body);

    // Validate input
    const body = schemas.login.parse(req.body);
    console.log('✅ Login data validated:', { email: body.email, passwordLength: body.password?.length });

    // Check if password is provided
    if (!body.password) {
      console.log('❌ No password provided');
      throw createError(400, 'Password is required');
    }

    // Find user
    console.log('🔍 Looking for user:', body.email);
    const user = await User.findOne({ email: body.email });

    if (!user) {
      console.log('❌ User not found:', body.email);
      throw createError(400, 'Invalid credentials');
    }

    console.log('✅ User found:', {
      id: user._id,
      email: user.email,
      role: user.role,
      hasPassword: !!user.password,
      passwordLength: user.password?.length
    });

    // Check if user has a password
    if (!user.password) {
      console.log('❌ User has no password stored');
      throw createError(500, 'User account is corrupted - no password stored');
    }

    // Compare passwords
    console.log('🔐 Comparing passwords...');
    console.log('Provided password length:', body.password.length);
    console.log('Stored password hash length:', user.password.length);

    const isMatch = await bcrypt.compare(body.password, user.password);
    console.log('🔐 Password comparison result:', isMatch);

    if (!isMatch) {
      console.log('❌ Invalid password for user:', body.email);
      throw createError(400, 'Invalid credentials');
    }

    // Generate token
    const secret = getJWTSecret();
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      secret,
      { expiresIn: '7d' }
    );

    console.log('✅ Login successful for:', user.email, 'Role:', user.role);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (e) {
    console.error('❌ Login error:', e.message);
    console.error('Stack:', e.stack);

    // Log additional debug info
    console.error('Request body keys:', Object.keys(req.body || {}));
    console.error('JWT_SECRET exists:', !!process.env.JWT_SECRET);

    next(e);
  }
};
