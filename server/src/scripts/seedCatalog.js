import 'dotenv/config';
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import {categories,products} from '../data/demoData.js';
if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI is required.');
await mongoose.connect(process.env.MONGODB_URI);
for(const c of categories)await Category.updateOne({slug:c.slug},{$setOnInsert:{name:c.name,slug:c.slug,description:c.description,isActive:true}},{upsert:true});
for(const p of products){const d=p.discount?{type:'fixed',value:p.originalPrice-p.price,isActive:true}:undefined;await Product.updateOne({slug:p.slug},{$setOnInsert:{name:p.name,slug:p.slug,description:p.description,categoryName:p.category,originalPrice:p.originalPrice,images:[{url:p.image}],foodType:p.foodType,preparationTime:Number.parseInt(p.prep,10),isAvailable:true,isFeatured:p.featured,isBestseller:p.bestseller,averageRating:p.rating,reviewCount:p.reviewCount,discount:d}},{upsert:true});}
console.log(`Seeded ${categories.length} categories and ${products.length} demo products.`);await mongoose.disconnect();
