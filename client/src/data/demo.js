export const categories = [
  { name: 'All', icon: '✦' },
  { name: 'Burgers', icon: '◉', image: '/images/hero-burger.jpg' },
  { name: 'Pizza', icon: '◌', image: '/images/wild-mushroom-pizza.jpg' },
  { name: 'Indian', icon: '♨', image: '/images/butter-chicken.jpg' },
  { name: 'Sides', icon: '✧', image: '/images/truffle-fries.jpg' },
  { name: 'Desserts', icon: '♡', image: '/images/chocolate-tart.jpg' },
  { name: 'Drinks', icon: '◍', image: '/images/mango-cooler.jpg' }
];

export const products = [
  { _id: 'p1', name: 'The Ember Smash', slug: 'the-ember-smash', category: 'Burgers', categoryName: 'Burgers', description: 'Two flame-seared patties, aged cheddar, smoky onion jam, house pickles & our secret ember sauce.', originalPrice: 429, price: 349, discount: 19, rating: 4.9, reviewCount: 128, foodType: 'Non-veg', prep: '18 min', bestseller: true, featured: true, image: '/images/hero-burger.jpg' },
  { _id: 'p2', name: 'Wild Mushroom Truffle', slug: 'wild-mushroom-truffle', category: 'Pizza', categoryName: 'Pizza', description: 'Wild mushrooms, fior di latte, truffle cream, parmesan snow & fresh thyme on our slow-fermented crust.', originalPrice: 549, price: 499, discount: 9, rating: 4.8, reviewCount: 96, foodType: 'Vegetarian', prep: '22 min', bestseller: true, featured: true, image: '/images/wild-mushroom-pizza.jpg' },
  { _id: 'p3', name: 'Smoky Butter Chicken', slug: 'smoky-butter-chicken', category: 'Indian', categoryName: 'Indian', description: 'Tandoor-kissed chicken simmered in a silky tomato makhani, finished with cultured cream and kasuri methi.', originalPrice: 389, price: 389, discount: 0, rating: 4.9, reviewCount: 214, foodType: 'Non-veg', prep: '20 min', bestseller: false, featured: true, image: '/images/butter-chicken.jpg' },
  { _id: 'p4', name: 'Crispy Truffle Fries', slug: 'crispy-truffle-fries', category: 'Sides', categoryName: 'Sides', description: 'Golden shoestring fries tossed in truffle oil, parmesan, parsley and a little flaky sea salt.', originalPrice: 249, price: 199, discount: 20, rating: 4.7, reviewCount: 72, foodType: 'Vegetarian', prep: '12 min', bestseller: false, featured: true, image: '/images/truffle-fries.jpg' },
  { _id: 'p5', name: 'Charred Corn & Avo', slug: 'charred-corn-avo', category: 'Burgers', categoryName: 'Burgers', description: 'A crisp, feel-good stack of charred sweet corn, smashed avocado, pepper jack and chipotle crema.', originalPrice: 329, price: 329, discount: 0, rating: 4.6, reviewCount: 59, foodType: 'Vegetarian', prep: '16 min', bestseller: false, featured: false, image: '/images/hero-burger.jpg' },
  { _id: 'p6', name: 'Midnight Chocolate Tart', slug: 'midnight-chocolate-tart', category: 'Desserts', categoryName: 'Desserts', description: 'A dark chocolate ganache tart with salted caramel, toasted hazelnut and a little theatre.', originalPrice: 289, price: 249, discount: 14, rating: 4.9, reviewCount: 83, foodType: 'Vegetarian', prep: '8 min', bestseller: true, featured: true, image: '/images/chocolate-tart.jpg' },
  { _id: 'p7', name: 'Hot Honey Pepperoni', slug: 'hot-honey-pepperoni', category: 'Pizza', categoryName: 'Pizza', description: 'Cup-and-char pepperoni, mozzarella, a drizzle of hot honey and a thin, blistered sourdough base.', originalPrice: 579, price: 529, discount: 9, rating: 4.8, reviewCount: 151, foodType: 'Non-veg', prep: '24 min', bestseller: true, featured: false, image: '/images/wild-mushroom-pizza.jpg' },
  { _id: 'p8', name: 'Mango & Mint Cooler', slug: 'mango-mint-cooler', category: 'Drinks', categoryName: 'Drinks', description: 'Alphonso mango, fresh mint, a squeeze of lime and crushed ice. Sunshine in a glass.', originalPrice: 189, price: 169, discount: 11, rating: 4.7, reviewCount: 47, foodType: 'Vegan', prep: '5 min', bestseller: false, featured: false, image: '/images/mango-cooler.jpg' }
];
