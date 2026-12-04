import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../../.env') });

import Organization from '../models/Organization.js';
import Administrator from '../models/Administrator.js';

/**
 * Seed script to initialize Always Filipino organization
 * This should be run once when setting up the database
 */

const seedAlwaysFilipino = async () => {
  try {
    console.log('🌱 Starting Always Filipino database seed...\n');

    // Connect to MongoDB
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB\n');

    // Check if organization already exists
    const existingOrg = await Organization.findOne();
    if (existingOrg) {
      console.log('⚠️  Organization already exists:');
      console.log(`   Name: ${existingOrg.name}`);
      console.log(`   Slug: ${existingOrg.slug}`);
      console.log(`   Created: ${existingOrg.createdAt}`);
      console.log('\n✋ Skipping organization creation\n');
    } else {
      // Create Always Filipino organization
      console.log('📝 Creating Always Filipino organization...');
      const organization = await Organization.create({
        name: 'Always Filipino',
        slug: 'always-filipino',
        description: 'A proud Filipino Clash of Clans community uniting multiple clans under one banner. Join us in battle and forge lasting friendships!',
        isActive: true,
      });
      console.log('✅ Always Filipino organization created!');
      console.log(`   ID: ${organization._id}`);
      console.log(`   Name: ${organization.name}`);
      console.log(`   Slug: ${organization.slug}\n`);
    }

    // Check if admin user exists
    const existingAdmin = await Administrator.findOne({ username: 'admin' });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists');
      console.log(`   Username: ${existingAdmin.username}`);
      console.log(`   Role: ${existingAdmin.role}`);
      console.log('\n✋ Skipping admin creation\n');
    } else {
      // Create default admin user
      console.log('👤 Creating default admin user...');
      
      // The model's pre-save hook will hash the password automatically
      // So we pass the PLAIN password in passwordHash field
      const admin = await Administrator.create({
        username: 'admin',
        email: 'admin@alwaysfilipino.com',
        passwordHash: 'changeme123', // Plain password - will be hashed by pre-save hook
        role: 'admin',
        isActive: true,
      });
      console.log('✅ Admin user created!');
      console.log(`   Username: ${admin.username}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   ⚠️  Default Password: changeme123`);
      console.log('   🔒 IMPORTANT: Please change this password immediately!\n');
    }

    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ Seed completed successfully!');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('\n📋 Next Steps:');
    console.log('   1. Log in to admin panel at http://localhost:5173/admin');
    console.log('   2. Use username: admin, password: changeme123');
    console.log('   3. Change the admin password immediately');
    console.log('   4. Register your first clan using the clan tag');
    console.log('   5. Mark it as the main clan if desired');
    console.log('\n🚀 Happy clashing!\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seed failed:', error.message);
    console.error(error);
    process.exit(1);
  }
};

// Run the seed
seedAlwaysFilipino();
