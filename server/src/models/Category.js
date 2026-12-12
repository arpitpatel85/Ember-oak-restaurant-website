import mongoose from 'mongoose';
const schema=new mongoose.Schema({name:{type:String,required:true,trim:true,unique:true},slug:{type:String,required:true,unique:true,index:true},description:String,image:String,isActive:{type:Boolean,default:true}},{timestamps:true});
export default mongoose.model('Category',schema);
