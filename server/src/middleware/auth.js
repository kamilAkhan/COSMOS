import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export async function protect(req,res,next){
 try{
  const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
  if(!token)return res.status(401).json({message:'Authentication required'});
  const decoded=jwt.verify(token,process.env.JWT_SECRET);
  const user=await User.findById(decoded.sub).select('-passwordHash');
  if(!user||!user.active)return res.status(401).json({message:'Account unavailable'});
  req.user=user;next();
 }catch{return res.status(401).json({message:'Invalid or expired session'});}
}
export const allowRoles=(...roles)=>(req,res,next)=>roles.includes(req.user?.role)?next():res.status(403).json({message:'You do not have permission'});
