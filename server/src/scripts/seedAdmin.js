import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const {MONGODB_URI,ADMIN_NAME,ADMIN_EMAIL,ADMIN_PASSWORD}=process.env;
if(!MONGODB_URI)throw new Error('MONGODB_URI is required. This provisioning script never creates a public admin registration path.');
if(!ADMIN_NAME||!ADMIN_EMAIL||!ADMIN_PASSWORD||ADMIN_PASSWORD.length<14)throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and a strong ADMIN_PASSWORD (at least 14 characters) in the server environment.');
await mongoose.connect(MONGODB_URI);
const email=ADMIN_EMAIL.toLowerCase();
const existing=await User.findOne({email});
if(existing){console.log('An account for that email already exists; no changes made.');await mongoose.disconnect();process.exit(0);}
const passwordHash=await bcrypt.hash(ADMIN_PASSWORD,12);
await User.create({name:ADMIN_NAME,email,passwordHash,role:'admin',emailVerificationStatus:true});
console.log(`Provisioned administrator: ${email}`);await mongoose.disconnect();
