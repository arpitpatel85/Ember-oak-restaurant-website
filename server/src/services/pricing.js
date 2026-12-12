export function priceProduct(product, now=new Date()){
 const original=Number(product.originalPrice||0);const d=product.discount;
 const valid=d?.isActive && (!d.startsAt||new Date(d.startsAt)<=now) && (!d.endsAt||new Date(d.endsAt)>now);
 let price=original;if(valid){if(d.type==='percentage')price=original*(1-Number(d.value)/100);else if(d.type==='fixed')price=original-Number(d.value);}
 price=Math.max(0,Math.round(price));return {originalPrice:original,price,discount:original>price?Math.round((1-price/original)*100):0,savings:original-price};
}
export function validateDiscount({type,value},originalPrice){if(!['percentage','fixed'].includes(type))throw new Error('Discount type must be percentage or fixed.');const n=Number(value);if(!Number.isFinite(n)||n<=0)throw new Error('Discount value must be greater than zero.');if(type==='percentage'&&n>90)throw new Error('Percentage discount cannot exceed 90%.');if(type==='fixed'&&n>=originalPrice)throw new Error('Fixed discount must be less than the original price.');return true;}
