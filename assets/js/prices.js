// Estimated US-dollar prices (NOT live Amazon prices). Edit to change the odds.
const PRICES = {
  // same order as PRODUCTS
  products: [50,50,100,160,80,45,44,350,25,25,200,17,27,12,15,25,30,10,13,16,13,60,40],
  // same order as ODDITIES
  oddities: [20,14,25,18,20,16,13,15,25,10,28,15,8,25,14,16,12,25,15,13,7,18,14,18,16,11,15,16,12,30,16,25,30,10,12,25],
  // same order as OBJECTS (all themes of an object share its price)
  objects: [12,14,16,22,9,18,20,35,13,32,40,19,21,7,20,23,6,17,11,8,15,18,12,15,19,10,11,25,12,9]
};
// The North Pole trip: possible only after this many full trees, then this chance per gift.
const TRIP = { fillsNeeded: 3, chance: 0.001 };
