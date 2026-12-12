import mongoose from 'mongoose';
export async function connectDatabase(){
 if(!process.env.MONGODB_URI){console.warn('MONGODB_URI not set — running in demo-memory mode. Configure MongoDB for persistent data.');return false;}
 await mongoose.connect(process.env.MONGODB_URI);console.log('MongoDB connected');return true;
}
export const isDbConnected=()=>mongoose.connection.readyState===1;
