import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
const tokenFor=u=>jwt.sign({sub:u._id,role:u.role},process.env.JWT_SECRET,{expiresIn:'12h'});
export async function register(req,res){
 try{
  const {name,email,password,institution,phone}=req.body;
  if(!name||!email||!password||password.length<8)return res.status(400).json({message:'Name, valid email and password (at least 8 characters) are required'});
  if(await User.exists({email:email.toLowerCase()}))return res.status(409).json({message:'An account with this email already exists'});
  const user=await User.create({name,email,passwordHash:await bcrypt.hash(password,12),institution,phone,role:'author'});
  res.status(201).json({token:tokenFor(user),user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 }catch(e){res.status(500).json({message:'Registration failed'});}
}
export async function login(req,res){
 try{
  const {email,password,portal}=req.body;
  const user=await User.findOne({email:email?.toLowerCase()});
  const expected=['admin','reviewer'].includes(portal)?portal:'author';
  if(!user||!user.active||user.role!==expected||!(await bcrypt.compare(password||'',user.passwordHash)))return res.status(401).json({message:'Invalid credentials for this login'});
  res.json({token:tokenFor(user),user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 }catch{res.status(500).json({message:'Login failed'});}
}
export async function me(req,res){res.json({user:{id:req.user._id,name:req.user.name,email:req.user.email,role:req.user.role,institution:req.user.institution}});}
