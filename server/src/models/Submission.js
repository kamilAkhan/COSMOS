import mongoose from 'mongoose';
const authorSchema=new mongoose.Schema({name:String,email:String,institution:String,orcid:String},{_id:false});
const submissionSchema=new mongoose.Schema({
  manuscriptId:{type:String,unique:true,index:true},
  title:{type:String,required:true,trim:true},
  abstract:{type:String,required:true},
  keywords:[String],
  articleType:{type:String,enum:['Research Article','Review Article','Conceptual Paper','Case Study','Industry Insight'],default:'Research Article'},
  authors:[authorSchema],
  correspondingAuthor:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  fileName:String,filePath:String,
  status:{type:String,enum:['Submitted','Initial Screening','Under Review','Revision Required','Accepted','Rejected','Published'],default:'Submitted'},
  editorNotes:String,decisionLetter:String,
  reviewerAssignments:[{reviewer:{type:mongoose.Schema.Types.ObjectId,ref:'User'},status:String, recommendation:String, comments:String, assignedAt:Date, submittedAt:Date}],
  issue:{type:mongoose.Schema.Types.ObjectId,ref:'Issue'},
  doi:String,publishedAt:Date
},{timestamps:true});
submissionSchema.pre('validate',function(next){if(!this.manuscriptId)this.manuscriptId=`COSMOS-${new Date().getFullYear()}-${Math.random().toString(36).slice(2,8).toUpperCase()}`;next();});
export default mongoose.model('Submission',submissionSchema);
