import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { memory } from '../data/state.js';
const secret=()=>process.env.JWT_ACCESS_SECRET||(process.env.NODE_ENV==='production'?null:'local-demo-secret-change-before-production');
export function signAccessToken(user){const s=secret();if(!s)throw new Error('JWT_ACCESS_SECRET is required.');return jwt.sign({sub:String(user._id),role:user.role},s,{expiresIn:process.env.JWT_ACCESS_EXPIRES_IN||'15m'});}
export async function authenticateUser(req,res,next){try{const token=req.cookies?.accessToken||req.headers.authorization?.replace(/^Bearer\s+/i,'');if(!token)return res.status(401).json({message:'Please sign in to continue.'});const s=secret();if(!s)return res.status(500).json({message:'Authentication is not configured.'});const payload=jwt.verify(token,s);const user=isDbConnected()?await User.findById(payload.sub):memory.users.find(u=>String(u._id)===String(payload.sub));if(!user||user.accountStatus==='suspended')return res.status(401).json({message:'Your session is no longer valid.'});req.user=user;next();}catch{return res.status(401).json({message:'Your session is invalid or has expired.'});}}
export function authorizeAdmin(req,res,next){if(!req.user)return res.status(401).json({message:'Authentication required.'});if(req.user.role!=='admin')return res.status(403).json({message:'Administrator access required.'});next();}
export function setAuthCookie(res,user){
  const isProd = process.env.NODE_ENV === 'production';
  const secure = process.env.COOKIE_SECURE !== undefined ? process.env.COOKIE_SECURE === 'true' : isProd;
  const sameSite = process.env.COOKIE_SAMESITE || (isProd ? 'none' : 'lax');
  res.cookie('accessToken',signAccessToken(user),{httpOnly:true,secure,sameSite,maxAge:15*60*1000,path:'/'});
}
