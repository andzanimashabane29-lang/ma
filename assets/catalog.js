const food = {
  Burgers: [
    ['monster', 'Monster Chicken', 145, 'Two grilled chicken patties, avocado, jalapeños and house sauce.', 'monster'],
    ['hawaiian', 'Hawaiian Burger', 120, 'BBQ sauce, cheddar, pineapple and caramelised onions.', 'hawaiian'],
    ['rump-burger', 'Rump Steak Burger', 148, '120 g rump steak with mushroom sauce.'],
    ['fox-burger', 'Fox Stuffed Beef Burger', 155, 'Cheddar and jalapeño stuffing, avocado and bacon.'],
  ],
  Starters: [
    ['starter-wings', 'Chicken Wings', 160, 'Spicy or BBQ.'],
    ['chicken-basket', 'Chicken Basket', 168, 'Chicken strips and wings.'],
    ['chicken-livers', 'Chicken Livers', 95, 'With crostini. Choose cream and sweet onion or peri-peri.'],
    ['prego-wings', 'Prego Wings', 170, 'Served with chips.'],
    ['starter-chicken-nachos', 'Chicken Nachos · starter', 130],
    ['starter-beef-nachos', 'Beef Nachos · starter', 150],
  ],
  Nachos: [
    ['nachos', 'Standard Nachos (V) · full', 130, 'Cheddar, salsa, jalapeños, avocado and sour cream.'],
    ['standard-nachos-half', 'Standard Nachos (V) · half', 95],
    ['beef-nachos-half', 'Beef Nachos · half', 110],
    ['beef-nachos-full', 'Beef Nachos · full', 140, '', 'nachos'],
    ['chicken-nachos-half', 'Chicken Nachos · half', 99],
    ['chicken-nachos-full', 'Chicken Nachos · full', 130],
  ],
  Grills: [
    ['tbone', 'T-bone Steak · 300 g', 199],
    ['platter', 'Born Platter', 320, 'BBQ wings, BBQ ribs, meatballs and fries.'],
    ['sirloin', 'Sirloin Steak · 250 g', 199],
    ['ribs-half', 'Ribs · half rack, 300 g', 160, 'Onion rings and chips.'],
    ['ribs-full', 'Ribs · full rack, 600 g', 265, 'Onion rings and chips.'],
    ['wings-half', 'Wings · half portion, 300 g', 148, 'Hot or BBQ, with fries.'],
    ['wings-full', 'Wings · full portion, 600 g', 240, 'Hot or BBQ, with fries.'],
  ],
  Wraps: [
    ['fajita', 'Beef Fajita Wrap', 110, 'Cheddar, lettuce, salsa, jalapeño, lime, avocado and sour cream.', 'fajita'],
    ['chicken-tacos', 'Chicken Tacos', 115, 'Avocado, chicken strips, Waldorf salad and tartare sauce.'],
    ['veggie-tacos', 'Veggie Tacos (V)', 115, 'Avocado with Waldorf salad or avocado with chilli sauce.'],
  ],
  Pasta: [
    ['bolognaise', 'Bolognaise', 180, 'Tomato, basil and extra virgin olive oil.'],
    ['boscaiola', 'Creamy Boscaiola', 175, 'Bacon, mushrooms, cream cheese, spring onion and parsley.'],
  ],
  'Sides & poppers': [
    ['strips', 'Chicken Strips', 75, 'Skinny fries and tartare sauce. Starting price from the menu highlight.', 'strips'],
    ['jalapeno-poppers', 'Jalapeño Poppers · 3 pieces', 130, 'Served with fries.'],
    ['onion-rings', 'Battered Onion Rings', 35],
    ['skinny-fries', 'Skinny Fries', 40],
    ['cajun-fries', 'Cajun Fries', 40],
    ['cream-poppers-3', 'Cream Cheese Poppers (V) · 3 pieces', 89],
    ['cream-poppers-4', 'Cream Cheese Poppers (V) · 4 pieces', 129],
    ['cheese-griller-3', 'Cheese Griller Poppers · 3 pieces', 89],
    ['cheese-griller-4', 'Cheese Griller Poppers · 4 pieces', 129],
    ['sweet-chilli-3', 'Sweet Chilli Poppers · 3 pieces', 89],
    ['sweet-chilli-4', 'Sweet Chilli Poppers · 4 pieces', 130],
  ],
};
const drinks = {
  Cocktails: [
    ['mojito', 'Mojito', 75],
    ['long-island-coke', 'Long Island Coke', 80],
    ['long-island-red-bull', 'Long Island Red Bull', 99],
    ['long-island-cranberry', 'Long Island Cranberry', 80],
    ['sex-on-the-beach', 'Sex on the Beach', 68],
    ['tequila-sunrise', 'Tequila Sunrise', 68],
    ['aperol-spritz', 'Aperol Spritz', 79],
    ['margarita', 'Margarita', 65],
    ['pina-colada', 'Piña Colada', 68],
    ['strawberry-daiquiri', 'Strawberry Daiquiri', 65],
    ['cosmopolitan', 'Cosmopolitan', 65],
  ],
  Jugs: [
    ['sangria-jug', 'Classic Sangria Jug', 150],
    ['margarita-jug', 'Margarita Jug', 150],
    ['mojito-jug', 'Mojito Jug', 150],
    ['long-island-jug', 'Long Island Iced Tea Jug', 170],
    ['lemonade-jug', 'Spiked Lemonade Jug', 150],
  ],
  'Draughts & beers': [
    ['castle-lager', 'Castle Lager', 38],
    ['windhoek', 'Windhoek Draught · 440 ml', 48],
    ['heineken', 'Heineken', 40],
    ['amstel', 'Amstel', 40],
    ['corona', 'Corona Extra', 48],
    ['stella', 'Stella Artois', 45],
  ],
  Wine: [
    ['house-white-glass', 'House White · glass', 45], ['house-white-bottle', 'House White · bottle', 240],
    ['house-red-glass', 'House Red · glass', 45], ['house-red-bottle', 'House Red · bottle', 240],
    ['house-rose-glass', 'House Rosé · glass', 45], ['house-rose-bottle', 'House Rosé · bottle', 240],
    ['pongracz', 'Pongrácz Sparkling · bottle', 350],
  ],
  'Ciders & coolers': [
    ['hunters-gold', 'Hunter’s Gold', 42], ['hunters-dry', 'Hunter’s Dry', 42],
    ['savanna', 'Savanna Dry', 48], ['brutal-fruit', 'Brutal Fruit', 40], ['flying-fish', 'Flying Fish', 42],
    ['bernini-blush', 'Bernini Blush', 45], ['bernini-classic', 'Bernini Classic', 45],
    ['strongbow', 'Strongbow Red Berry', 45], ['caribbean-twist', 'Caribbean Twist Peach', 49],
  ],
  'Cold drinks': [
    ['red-bull', 'Original Red Bull', 45], ['watermelon-red-bull', 'Watermelon Red Bull', 45], ['apricot-red-bull', 'Apricot Red Bull', 45],
    ['coke', 'Coke · 300 ml', 35], ['fanta', 'Fanta · 300 ml', 35], ['water', 'Still Water · 500 ml', 30],
    ['orange-juice', 'Orange Juice', 35], ['cranberry-juice', 'Cranberry Juice', 35],
    ['appletiser', 'Appletiser', 42], ['grapetiser', 'Red Grapetiser', 42],
  ],
  Shots: [
    ['amarula', 'Amarula', 30], ['frangelico', 'Frangelico', 35], ['jager', 'Jägermeister', 32],
    ['cuervo-gold', 'Jose Cuervo Gold', 40], ['cuervo-silver', 'Jose Cuervo Silver', 40], ['kahlua', 'Kahlúa', 35],
    ['springbok', 'Springbok', 40], ['blowjob', 'Blowjob', 40],
    ['tequila-five', 'Tequila · 5 shots', 100], ['jager-four', 'Jägermeister · 4 shots', 100],
  ],
  Brandy: [['hennessy', 'Hennessy VS', 53]],
  'Whisky & bourbon': [
    ['bains', 'Bain’s', 30], ['bells', 'Bell’s', 30], ['glenfiddich', 'Glenfiddich', 50],
    ['southern-comfort', 'Southern Comfort', 25], ['southern-red', 'Southern Comfort Red', 30], ['southern-black', 'Southern Comfort Black', 40],
    ['jb', 'J&B', 30], ['jameson', 'Jameson', 40], ['walker-black', 'Johnnie Walker Black', 40],
    ['walker-red', 'Johnnie Walker Red', 35], ['scottish-leader', 'Scottish Leader', 35],
  ],
  Spirits: [
    ['richelieu', 'Richelieu', 30], ['klipdrift', 'Klipdrift', 30], ['gordons', 'Gordon’s', 30],
    ['captain-morgan', 'Captain Morgan', 30], ['spiced-gold', 'Spiced Gold', 30], ['jack-daniels', 'Jack Daniel’s', 40],
    ['skyy', 'Skyy Vodka', 40], ['pushkin', 'Count Pushkin Vodka', 30], ['russian-bear', 'Russian Bear', 30], ['smirnoff', 'Smirnoff Vodka', 30],
  ],
};

function entries(sections, group) {
  return Object.entries(sections).flatMap(([category, rows]) =>
    rows.map(([id, name, rand, description = '', photo]) => ({ id, name, group, category, price: rand * 100, description, photo }))
  );
}

export const menu = [...entries(food, 'Food'), ...entries(drinks, 'Drinks')];
export const money = (cents) => 'R' + (cents / 100).toFixed(cents % 100 ? 2 : 0);
export const statuses = ['received', 'preparing', 'ready', 'completed'];
export const statusNames = ['Received', 'Preparing', 'Ready', 'Completed'];
export const shortCode = (id) => 'MD-' + id.slice(0, 7).toUpperCase();
export const modeName = (mode, seats) => mode === 'takeaway' ? 'Takeaway' : seats ? 'Dine-in · ' + seats + ' seats' : 'Dine-in';
