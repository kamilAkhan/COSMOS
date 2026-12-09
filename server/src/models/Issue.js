import mongoose from 'mongoose';
const issueSchema=new mongoose.Schema({
  volume:{type:Number,required:true},issue:{type:Number,required:true},year:{type:Number,required:true},
  title:{type:String,default:''},publicationDate:Date,description:String,isCurrent:{type:Boolean,default:false}
},{timestamps:true});
issueSchema.index({volume:1,issue:1,year:1},{unique:true});
export default mongoose.model('Issue',issueSchema);
