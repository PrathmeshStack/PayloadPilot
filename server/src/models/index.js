import mongoose from 'mongoose';
const base={timestamps:true};
export const User=mongoose.model('User',new mongoose.Schema({name:{type:String,required:true},email:{type:String,unique:true,required:true,lowercase:true},password:{type:String,required:true,select:false}},base));
export const Project=mongoose.model('Project',new mongoose.Schema({userId:{type:mongoose.Types.ObjectId,ref:'User',index:true},name:{type:String,required:true},description:String},base));
export const Payload=mongoose.model('Payload',new mongoose.Schema({userId:{type:mongoose.Types.ObjectId,ref:'User',index:true},projectId:mongoose.Types.ObjectId,name:{type:String,required:true},description:String,content:{type:mongoose.Schema.Types.Mixed,required:true},tags:[String]},base));
export const SavedSchema=mongoose.model('Schema',new mongoose.Schema({userId:{type:mongoose.Types.ObjectId,ref:'User',index:true},name:String,schemaContent:mongoose.Schema.Types.Mixed},base));
export const Comparison=mongoose.model('Comparison',new mongoose.Schema({userId:mongoose.Types.ObjectId,originalPayload:mongoose.Schema.Types.Mixed,comparedPayload:mongoose.Schema.Types.Mixed,differences:mongoose.Schema.Types.Mixed,summary:mongoose.Schema.Types.Mixed},base));
export const APIHistory=mongoose.model('APIHistory',new mongoose.Schema({userId:mongoose.Types.ObjectId,method:String,url:String,statusCode:Number,responseTime:Number,success:Boolean},base));
export const Validation=mongoose.model('Validation',new mongoose.Schema({userId:mongoose.Types.ObjectId,errorCount:Number},base));
