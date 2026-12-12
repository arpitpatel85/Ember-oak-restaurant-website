import mongoose from 'mongoose';
const schema=new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},productId:{type:mongoose.Schema.Types.ObjectId,ref:'Product',required:true,index:true},orderId:{type:mongoose.Schema.Types.ObjectId,ref:'Order',required:true},rating:{type:Number,required:true,min:1,max:5},comment:{type:String,maxlength:2000,trim:true},images:[String],verifiedPurchase:{type:Boolean,default:false},moderationStatus:{type:String,enum:['visible','hidden','removed'],default:'visible'},moderatedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'},moderatedAt:Date},{timestamps:true});
schema.index({userId:1,productId:1,orderId:1},{unique:true});
export default mongoose.model('Review',schema);
