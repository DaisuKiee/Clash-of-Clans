// Test script to verify admin user and password
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '.env') });

import Administrator from './src/models/Administrator.js';

async function testLogin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected\n');

    // Find admin user
    console.log('Looking for admin user...');
    const admin = await Administrator.findOne({ username: 'admin' }).select('+passwordHash');
    
    if (!admin) {
      console.log('❌ Admin user not found!');
      process.exit(1);
    }

    console.log('✅ Admin user found:');
    console.log('   Username:', admin.username);
    console.log('   Email:', admin.email);
    console.log('   Role:', admin.role);
    console.log('   Active:', admin.isActive);
    console.log('   Has passwordHash:', !!admin.passwordHash);
    console.log('   PasswordHash length:', admin.passwordHash?.length);
    console.log('\nTesting password comparison...');
    
    // Test password manually
    const testPassword = 'changeme123';
    const isValid = await bcrypt.compare(testPassword, admin.passwordHash);
    console.log('   Direct bcrypt.compare result:', isValid);
    
    // Test using model method
    const isValidMethod = await admin.comparePassword(testPassword);
    console.log('   Model comparePassword result:', isValidMethod);
    
    if (isValid) {
      console.log('\n✅ Password is correct!');
    } else {
      console.log('\n❌ Password does not match!');
      console.log('\nLet\'s reset the password...');
      admin.passwordHash = await bcrypt.hash(testPassword, 10);
      await admin.save();
      console.log('✅ Password reset successfully!');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

testLogin();
