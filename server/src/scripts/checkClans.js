import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Clan from '../models/Clan.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

async function checkClans() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find all clans
    const clans = await Clan.find({});

    console.log(`\nFound ${clans.length} clans:\n`);

    for (const clan of clans) {
      console.log(`Name: "${clan.name}"`);
      console.log(`Tag: ${clan.clanTag}`);
      console.log(`Slug: ${clan.slug || 'UNDEFINED'}`);
      console.log(`ID: ${clan._id}`);
      console.log('---');
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nMongoDB connection closed');
  }
}

checkClans();
