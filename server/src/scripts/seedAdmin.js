import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
await mongoose.connect(process.env.MONGODB_URI);
const email=(process.env.ADMIN_EMAIL||'admin@cosmosjournal.in').toLowerCase();
const password=process.env.ADMIN_PASSWORD;
if(!password||password.length<12){console.error('Set ADMIN_PASSWORD in .env (minimum 12 characters)');process.exit(1);}
const passwordHash=await bcrypt.hash(password,12);
await User.findOneAndUpdate({email},{name:process.env.ADMIN_NAME||'COSMOS Administrator',email,passwordHash,role:'admin',active:true},{upsert:true,new:true});
console.log(`Admin account ready: ${email}`);
await mongoose.disconnect();
