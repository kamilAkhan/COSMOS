import {depositToCrossref} from '../services/crossref.js';
import Submission from '../models/Submission.js';
import Issue from '../models/Issue.js';
import User from '../models/User.js';
import Archive from '../models/Archive.js';
import fs from 'fs';
import path from 'path';

export async function submit(req,res){
 try{
  const {title,abstract,keywords,articleType,authors}=req.body;
  if(!title||!abstract||!req.file)return res.status(400).json({message:'Title, abstract and manuscript file are required'});
  let parsed=[];try{parsed=JSON.parse(authors||'[]')}catch{}
  const item=await Submission.create({title,abstract,keywords:(keywords||'').split(',').map(x=>x.trim()).filter(Boolean),articleType,authors:parsed.length?parsed:[{name:req.user.name,email:req.user.email,institution:req.user.institution||''}],correspondingAuthor:req.user._id,fileName:req.file.originalname,filePath:req.file.filename});
  res.status(201).json({submission:item});
 }catch(e){res.status(500).json({message:'Could not submit manuscript'});}
}
export async function mySubmissions(req,res){
 const items=await Submission.find({correspondingAuthor:req.user._id}).sort({createdAt:-1}).select('-reviewerAssignments');
 res.json({submissions:items});
}
export async function publicIssues(req,res){
 const issues=await Issue.find().sort({year:-1,volume:-1,issue:-1});
 res.json({issues});
}
export async function publicArticles(req,res){
 const items=await Submission.find({status:'Published'}).populate('issue').sort({publishedAt:-1});
 res.json({articles:items});
}
export async function article(req,res){
 const item=await Submission.findOne({$or:[{_id:req.params.id},{manuscriptId:req.params.id}],status:'Published'}).populate('issue').select('-reviewerAssignments -editorNotes');
 if(!item)return res.status(404).json({message:'Article not found'});
 res.json({article:item});
}
export async function download(req,res){
 const item=await Submission.findOne({$or:[{_id:req.params.id},{manuscriptId:req.params.id}],status:'Published'});
 if(!item||!item.filePath)return res.status(404).json({message:'File not found'});
 const file=path.resolve('uploads',item.filePath); if(!fs.existsSync(file))return res.status(404).json({message:'File not found'});
 res.download(file,item.fileName||'article.pdf');
}
export async function adminStats(req,res){
 const [total,pending,review,published,authors]=await Promise.all([
 Submission.countDocuments(),Submission.countDocuments({status:{$in:['Submitted','Initial Screening']}}),
 Submission.countDocuments({status:'Under Review'}),Submission.countDocuments({status:'Published'}),User.countDocuments({role:'author'})
 ]);
 res.json({stats:{total,pending,underReview:review,published,authors}});
}
export async function adminSubmissions(req,res){
 const items=await Submission.find().populate('correspondingAuthor','name email').sort({createdAt:-1});
 res.json({submissions:items});
}
export async function updateStatus(req,res){
 const allowed=['Submitted','Initial Screening','Under Review','Revision Required','Accepted','Rejected','Published'];
 if(!allowed.includes(req.body.status))return res.status(400).json({message:'Invalid status'});
 const item=await Submission.findByIdAndUpdate(req.params.id,{status:req.body.status,editorNotes:req.body.editorNotes||''},{new:true});
 if(!item)return res.status(404).json({message:'Submission not found'});
 res.json({submission:item});
}
export async function createIssue(req,res){
 try{const issue=await Issue.create(req.body);res.status(201).json({issue});}
 catch{res.status(400).json({message:'Issue could not be created. Check volume, issue and year.'});}
}
export async function publish(req,res){
 const {issueId,doi}=req.body;
 const issue=await Issue.findById(issueId);if(!issue)return res.status(404).json({message:'Select a valid issue'});
 const item=await Submission.findByIdAndUpdate(req.params.id,{status:'Published',issue:issueId,doi:doi||'',publishedAt:new Date()},{new:true});
 if(!item)return res.status(404).json({message:'Submission not found'});
 res.json({submission:item});
}
export async function reviewers(req,res){
 const users=await User.find({role:'reviewer',active:true}).select('name email institution');
 res.json({reviewers:users});
}
export async function assignReviewer(req,res){
 const item=await Submission.findById(req.params.id);const reviewer=await User.findOne({_id:req.body.reviewerId,role:'reviewer'});
 if(!item||!reviewer)return res.status(404).json({message:'Submission or reviewer not found'});
 item.reviewerAssignments.push({reviewer:reviewer._id,status:'Assigned',assignedAt:new Date()});item.status='Under Review';await item.save();
 res.json({submission:item});
}

export async function createReviewer(req,res){
 try{
  const {name,email,password,institution}=req.body;
  if(!name||!email||!password||password.length<8)return res.status(400).json({message:'Name, email and password (8+ characters) are required'});
  const exists=await User.exists({email:email.toLowerCase()});if(exists)return res.status(409).json({message:'Email already exists'});
  const bcrypt=(await import('bcryptjs')).default;
  const user=await User.create({name,email,passwordHash:await bcrypt.hash(password,12),institution,role:'reviewer'});
  res.status(201).json({reviewer:{id:user._id,name:user.name,email:user.email}});
 }catch{res.status(500).json({message:'Could not create reviewer'});}
}
export async function reviewerAssignments(req,res){
 const items=await Submission.find({'reviewerAssignments.reviewer':req.user._id}).sort({createdAt:-1});
 const mine=items.map(s=>{const a=s.reviewerAssignments.find(x=>String(x.reviewer)===String(req.user._id));return {_id:s._id,manuscriptId:s.manuscriptId,title:s.title,abstract:s.abstract,status:s.status,review:a};});
 res.json({assignments:mine});
}
export async function submitReview(req,res){
 const {recommendation,comments}=req.body;
 if(!['Accept','Minor Revision','Major Revision','Reject'].includes(recommendation)||!comments)return res.status(400).json({message:'Recommendation and review comments are required'});
 const item=await Submission.findOne({_id:req.params.id,'reviewerAssignments.reviewer':req.user._id});
 if(!item)return res.status(404).json({message:'Review assignment not found'});
 const assignment=item.reviewerAssignments.find(x=>String(x.reviewer)===String(req.user._id));
 assignment.status='Completed';assignment.recommendation=recommendation;assignment.comments=comments;assignment.submittedAt=new Date();
 await item.save();res.json({message:'Review submitted'});
}

export async function depositDoi(req,res){
 try{
  const item=await Submission.findById(req.params.id).populate('issue');
  if(!item||item.status!=='Published')return res.status(400).json({message:'Only published articles assigned to an issue can be deposited'});
  const result=await depositToCrossref(item);
  item.doi=result.doi;await item.save();
  res.json({message:'Crossref deposit submitted',doi:result.doi,resource:result.resource,crossrefResponse:result.response});
 }catch(e){res.status(400).json({message:e.message||'Crossref deposit failed'});}
}


export async function publicArchives(req,res){
 const archives=await Archive.find().sort({yearTo:-1,yearFrom:-1,createdAt:-1});
 const protocol=(req.get('x-forwarded-proto')||req.protocol).split(',')[0].trim();
 res.json({archives:archives.map(a=>({ ...a.toObject(),fileUrl:`${protocol}://${req.get('host')}/uploads/archives/${a.filePath}` }))});
}
export async function createArchive(req,res){
 try{
  const {title,yearFrom,yearTo,description=''}=req.body;
  const from=Number(yearFrom),to=Number(yearTo);
  if(!title||!req.file||!Number.isInteger(from)||!Number.isInteger(to)||from<1900||to>2024||from>to)return res.status(400).json({message:'Provide a title, a PDF and a valid year range ending no later than 2024'});
  const archive=await Archive.create({title,yearFrom:from,yearTo:to,description,fileName:req.file.originalname,filePath:req.file.filename});
  res.status(201).json({archive});
 }catch(e){res.status(500).json({message:'Could not save historical archive'});}
}
export async function deleteArchive(req,res){
 const archive=await Archive.findByIdAndDelete(req.params.id);
 if(!archive)return res.status(404).json({message:'Archive not found'});
 const file=path.resolve('uploads','archives',archive.filePath);if(fs.existsSync(file))fs.unlinkSync(file);
 res.json({message:'Archive deleted'});
}
