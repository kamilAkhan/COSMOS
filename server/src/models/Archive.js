import mongoose from 'mongoose';
const archiveSchema=new mongoose.Schema({title:{type:String,required:true,trim:true},yearFrom:{type:Number,required:true,min:1900,max:2024},yearTo:{type:Number,required:true,min:1900,max:2024},description:{type:String,default:''},fileName:{type:String,required:true},filePath:{type:String,required:true}},{timestamps:true});
export default mongoose.model('Archive',archiveSchema);
