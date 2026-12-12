import test from 'node:test';
import assert from 'node:assert/strict';
process.env.NODE_ENV='test';
const {default:app}=await import('../src/app.js');
const {priceProduct,validateDiscount}=await import('../src/services/pricing.js');
const request=(await import('supertest')).default;

test('server pricing ignores expired discounts and rounds safely',()=>{
 const expired=priceProduct({originalPrice:500,discount:{type:'percentage',value:20,isActive:true,startsAt:new Date('2020-01-01'),endsAt:new Date('2021-01-01')}},new Date('2026-01-01'));
 assert.equal(expired.price,500);assert.equal(expired.savings,0);
 const valid=priceProduct({originalPrice:500,discount:{type:'percentage',value:20,isActive:true}});
 assert.equal(valid.price,400);assert.equal(valid.discount,20);
});

test('discount validator rejects negative and price-exceeding discounts',()=>{
 assert.throws(()=>validateDiscount({type:'percentage',value:-2},500));
 assert.throws(()=>validateDiscount({type:'fixed',value:500},500));
 assert.equal(validateDiscount({type:'fixed',value:50},500),true);
});

test('public registration ignores a client-supplied admin role',async()=>{
 const agent=request.agent(app);const email=`customer-${Date.now()}@example.com`;
 const created=await agent.post('/api/auth/register').send({name:'Test Customer',email,password:'test-password-123',role:'admin'}).expect(201);
 assert.equal(created.body.user.role,'user');
 const me=await agent.get('/api/auth/me').expect(200);
 assert.equal(me.body.user.role,'user');
});

test('unauthenticated and regular users cannot access admin APIs',async()=>{
 await request(app).get('/api/admin/dashboard').expect(401);
 const agent=request.agent(app);await agent.post('/api/auth/register').send({name:'Regular User',email:`regular-${Date.now()}@example.com`,password:'test-password-123'}).expect(201);
 await agent.get('/api/admin/dashboard').expect(403);
});

test('order creation recalculates prices on server and protects ownership',async()=>{
 const agent=request.agent(app);const email=`buyer-${Date.now()}@example.com`;
 await agent.post('/api/auth/register').send({name:'Buyer User',email,password:'test-password-123'}).expect(201);
 const response=await agent.post('/api/orders').send({items:[{productId:'p1',quantity:1}],paymentMethod:'cod',address:{line1:'1 Demo Road',city:'Kanpur',pincode:'208001'},totalAmount:1}).expect(201);
 assert.equal(response.body.order.totalAmount,398); // ₹349 item plus ₹49 delivery; client total is ignored
 const foreign=request.agent(app);await foreign.post('/api/auth/register').send({name:'Another Buyer',email:`other-${Date.now()}@example.com`,password:'test-password-123'}).expect(201);
 await foreign.get(`/api/orders/${response.body.order._id}`).expect(404);
});
