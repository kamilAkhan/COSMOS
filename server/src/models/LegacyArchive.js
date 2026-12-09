import mongoose from 'mongoose';
const legacyArchiveSchema=new mongoose.Schema({
  title:{type:String,required:true,trim:true},
  yearLabel:{type:String,default:'Before 2025'},
  fileName:{type:String,required:true},
  filePath:{type:String,required:true},
  description:{type:String,default:''},
  uploadedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'}
},{timestamps:true});
export default mongoose.model('LegacyArchive',legacyArchiveSchema);
