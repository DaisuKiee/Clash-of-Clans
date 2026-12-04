// Delete admin user to re-seed
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '.env') });

import Administrator from './src/models/Administrator.js';

async function deleteAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected\n');

    console.log('Deleting admin user...');
    const result = await Administrator.deleteOne({ username: 'admin' });
    
    if (result.deletedCount > 0) {
      console.log('✅ Admin user deleted!');
    } else {
      console.log('⚠️  Admin user not found');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

deleteAdmin();
