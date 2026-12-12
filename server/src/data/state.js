import { categories as seedCategories, products as seedProducts } from './demoData.js';
const demoProducts=seedProducts.map(product=>({...product,discount:product.discount?{type:'fixed',value:product.originalPrice-product.price,isActive:true}:null}));
export const memory={users:[],categories:seedCategories.map(x=>({...x})),products:demoProducts,orders:[],payments:[],reviews:[],audit:[]};
