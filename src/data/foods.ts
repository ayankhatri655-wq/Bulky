import { FoodCategory, FoodItem, MealType } from '../types/hevy';

export const MEAL_SECTIONS: Array<{ key: MealType; label: string; icon: string }> = [
  { key: 'breakfast', label: 'Breakfast', icon: 'sunny-outline' },
  { key: 'lunch', label: 'Lunch', icon: 'restaurant-outline' },
  { key: 'dinner', label: 'Dinner', icon: 'moon-outline' },
  { key: 'snack', label: 'Snacks', icon: 'cafe-outline' },
];

export const FOOD_CATEGORY_LABELS: Record<FoodCategory, string> = {
  indian: 'Indian',
  protein: 'Protein',
  grains: 'Grains & Carbs',
  dairy: 'Dairy',
  fruits: 'Fruits',
  vegetables: 'Vegetables',
  snacks: 'Snacks & Nuts',
  beverages: 'Beverages',
  supplements: 'Supplements',
};

export const DEFAULT_FOODS: FoodItem[] = [
  // Indian Staples & Meals
  { id: 'f-roti', name: 'Wheat Roti / Chapati', category: 'indian', servingLabel: '1 medium (40g)', servingGrams: 40, calories: 120, protein: 3.6, carbs: 22, fat: 1.8, fiber: 2.8 },
  { id: 'f-paratha-plain', name: 'Plain Paratha', category: 'indian', servingLabel: '1 piece (60g)', servingGrams: 60, calories: 210, protein: 4.5, carbs: 28, fat: 9.0, fiber: 2.5 },
  { id: 'f-aloo-paratha', name: 'Aloo Paratha', category: 'indian', servingLabel: '1 piece (110g)', servingGrams: 110, calories: 290, protein: 6.0, carbs: 42, fat: 11.0, fiber: 3.5 },
  { id: 'f-dal-tadka', name: 'Dal Tadka (Yellow Lentils)', category: 'indian', servingLabel: '1 bowl (200g)', servingGrams: 200, calories: 220, protein: 11.0, carbs: 28, fat: 7.0, fiber: 5.5 },
  { id: 'f-rajma', name: 'Rajma Curry', category: 'indian', servingLabel: '1 bowl (200g)', servingGrams: 200, calories: 255, protein: 12.5, carbs: 36, fat: 6.5, fiber: 8.0 },
  { id: 'f-chole', name: 'Chole / Chana Masala', category: 'indian', servingLabel: '1 bowl (200g)', servingGrams: 200, calories: 270, protein: 11.5, carbs: 38, fat: 8.0, fiber: 7.5 },
  { id: 'f-paneer-bhurji', name: 'Paneer Bhurji', category: 'indian', servingLabel: '1 bowl (150g)', servingGrams: 150, calories: 340, protein: 19.0, carbs: 6, fat: 26.0, fiber: 1.0 },
  { id: 'f-paneer-tikka', name: 'Paneer Tikka (Grilled)', category: 'indian', servingLabel: '150g', servingGrams: 150, calories: 320, protein: 21.0, carbs: 7, fat: 23.0, fiber: 1.2 },
  { id: 'f-idli', name: 'Idli (Steamed)', category: 'indian', servingLabel: '2 pieces (100g)', servingGrams: 100, calories: 130, protein: 4.0, carbs: 26, fat: 0.8, fiber: 1.5 },
  { id: 'f-masala-dosa', name: 'Masala Dosa', category: 'indian', servingLabel: '1 dosa (180g)', servingGrams: 180, calories: 360, protein: 8.0, carbs: 54, fat: 12.5, fiber: 3.2 },
  { id: 'f-plain-dosa', name: 'Plain Dosa', category: 'indian', servingLabel: '1 dosa (100g)', servingGrams: 100, calories: 170, protein: 4.5, carbs: 28, fat: 4.2, fiber: 1.5 },
  { id: 'f-poha', name: 'Kanda Poha', category: 'indian', servingLabel: '1 bowl (180g)', servingGrams: 180, calories: 250, protein: 5.0, carbs: 42, fat: 6.5, fiber: 2.5 },
  { id: 'f-upma', name: 'Rava Upma', category: 'indian', servingLabel: '1 bowl (180g)', servingGrams: 180, calories: 245, protein: 5.5, carbs: 39, fat: 7.5, fiber: 2.2 },
  { id: 'f-khichdi', name: 'Moong Dal Khichdi', category: 'indian', servingLabel: '1 bowl (220g)', servingGrams: 220, calories: 260, protein: 10.0, carbs: 42, fat: 5.5, fiber: 4.0 },
  { id: 'f-chicken-biryani', name: 'Chicken Biryani', category: 'indian', servingLabel: '1 plate (300g)', servingGrams: 300, calories: 480, protein: 26.0, carbs: 54, fat: 17.0, fiber: 2.0 },
  { id: 'f-veg-biryani', name: 'Veg Biryani', category: 'indian', servingLabel: '1 plate (280g)', servingGrams: 280, calories: 390, protein: 9.0, carbs: 58, fat: 13.0, fiber: 4.0 },
  { id: 'f-palak-paneer', name: 'Palak Paneer', category: 'indian', servingLabel: '1 bowl (200g)', servingGrams: 200, calories: 295, protein: 15.0, carbs: 10, fat: 22.0, fiber: 3.5 },
  { id: 'f-butter-chicken', name: 'Butter Chicken', category: 'indian', servingLabel: '1 bowl (200g)', servingGrams: 200, calories: 380, protein: 24.0, carbs: 12, fat: 26.0, fiber: 1.5 },
  { id: 'f-tandoori-chicken', name: 'Tandoori Chicken (2 pcs)', category: 'indian', servingLabel: '200g', servingGrams: 200, calories: 290, protein: 36.0, carbs: 4, fat: 14.0, fiber: 0.5 },
  { id: 'f-besan-chilla', name: 'Besan Chilla', category: 'indian', servingLabel: '2 chillas (120g)', servingGrams: 120, calories: 220, protein: 11.0, carbs: 27, fat: 7.0, fiber: 4.5 },
  { id: 'f-sambar', name: 'Sambar', category: 'indian', servingLabel: '1 bowl (180g)', servingGrams: 180, calories: 130, protein: 5.5, carbs: 20, fat: 3.0, fiber: 4.0 },
  { id: 'f-samosa', name: 'Punjabi Samosa', category: 'indian', servingLabel: '1 piece (85g)', servingGrams: 85, calories: 260, protein: 4.5, carbs: 30, fat: 14.0, fiber: 2.5 },

  // High-Protein Foods
  { id: 'f-chicken-breast', name: 'Chicken Breast (Grilled/Boiled)', category: 'protein', servingLabel: '100g', servingGrams: 100, calories: 165, protein: 31.0, carbs: 0, fat: 3.6, fiber: 0 },
  { id: 'f-egg-whole', name: 'Whole Egg (Boiled)', category: 'protein', servingLabel: '1 large (50g)', servingGrams: 50, calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0 },
  { id: 'f-egg-white', name: 'Egg White (Boiled)', category: 'protein', servingLabel: '1 large (33g)', servingGrams: 33, calories: 17, protein: 3.6, carbs: 0.2, fat: 0.1, fiber: 0 },
  { id: 'f-omelette-2', name: '2-Egg Omelette', category: 'protein', servingLabel: '110g', servingGrams: 110, calories: 195, protein: 13.0, carbs: 1.5, fat: 15.0, fiber: 0 },
  { id: 'f-salmon', name: 'Salmon Fillet (Grilled)', category: 'protein', servingLabel: '100g', servingGrams: 100, calories: 206, protein: 22.0, carbs: 0, fat: 12.4, fiber: 0 },
  { id: 'f-tuna', name: 'Tuna (Canned in Water)', category: 'protein', servingLabel: '100g', servingGrams: 100, calories: 116, protein: 25.5, carbs: 0, fat: 1.0, fiber: 0 },
  { id: 'f-prawns', name: 'Prawns / Shrimp (Cooked)', category: 'protein', servingLabel: '100g', servingGrams: 100, calories: 99, protein: 24.0, carbs: 0.2, fat: 0.3, fiber: 0 },
  { id: 'f-tofu', name: 'Firm Tofu', category: 'protein', servingLabel: '100g', servingGrams: 100, calories: 144, protein: 15.8, carbs: 2.8, fat: 8.7, fiber: 2.0 },
  { id: 'f-soya-chunks', name: 'Soya Chunks (Dry Weight)', category: 'protein', servingLabel: '50g dry', servingGrams: 50, calories: 172, protein: 26.0, carbs: 16.5, fat: 0.3, fiber: 6.5 },
  { id: 'f-lean-beef', name: 'Lean Beef Steak (90% Lean)', category: 'protein', servingLabel: '100g', servingGrams: 100, calories: 215, protein: 26.0, carbs: 0, fat: 12.0, fiber: 0 },
  { id: 'f-turkey-breast', name: 'Turkey Breast (Roasted)', category: 'protein', servingLabel: '100g', servingGrams: 100, calories: 135, protein: 29.0, carbs: 0, fat: 1.5, fiber: 0 },
  { id: 'f-sprouts', name: 'Moong Sprouts (Boiled)', category: 'protein', servingLabel: '1 cup (100g)', servingGrams: 100, calories: 95, protein: 7.5, carbs: 15.0, fat: 0.5, fiber: 4.5 },

  // Dairy
  { id: 'f-paneer-raw', name: 'Paneer (Cottage Cheese)', category: 'dairy', servingLabel: '100g', servingGrams: 100, calories: 265, protein: 18.3, carbs: 3.4, fat: 20.8, fiber: 0 },
  { id: 'f-lowfat-paneer', name: 'Low-Fat Paneer', category: 'dairy', servingLabel: '100g', servingGrams: 100, calories: 175, protein: 20.0, carbs: 4.0, fat: 9.0, fiber: 0 },
  { id: 'f-milk-whole', name: 'Whole Milk', category: 'dairy', servingLabel: '1 cup (250ml)', servingGrams: 250, calories: 150, protein: 8.0, carbs: 12.0, fat: 8.0, fiber: 0 },
  { id: 'f-milk-skim', name: 'Skim / Toned Milk', category: 'dairy', servingLabel: '1 cup (250ml)', servingGrams: 250, calories: 95, protein: 8.5, carbs: 12.0, fat: 1.5, fiber: 0 },
  { id: 'f-curd', name: 'Plain Curd / Dahi', category: 'dairy', servingLabel: '1 bowl (150g)', servingGrams: 150, calories: 98, protein: 5.5, carbs: 7.0, fat: 5.2, fiber: 0 },
  { id: 'f-greek-yogurt', name: 'Greek Yogurt (Plain)', category: 'dairy', servingLabel: '150g', servingGrams: 150, calories: 105, protein: 15.0, carbs: 6.0, fat: 1.8, fiber: 0 },
  { id: 'f-cheddar', name: 'Cheddar Cheese', category: 'dairy', servingLabel: '1 slice (28g)', servingGrams: 28, calories: 113, protein: 7.0, carbs: 0.4, fat: 9.3, fiber: 0 },
  { id: 'f-ghee', name: 'Desi Ghee', category: 'dairy', servingLabel: '1 tsp (5g)', servingGrams: 5, calories: 45, protein: 0, carbs: 0, fat: 5.0, fiber: 0 },
  { id: 'f-butter', name: 'Butter', category: 'dairy', servingLabel: '1 tbsp (14g)', servingGrams: 14, calories: 102, protein: 0.1, carbs: 0, fat: 11.5, fiber: 0 },

  // Grains & Carbs
  { id: 'f-white-rice', name: 'Cooked White Rice', category: 'grains', servingLabel: '1 bowl (150g)', servingGrams: 150, calories: 195, protein: 4.0, carbs: 42.0, fat: 0.4, fiber: 0.6 },
  { id: 'f-brown-rice', name: 'Cooked Brown Rice', category: 'grains', servingLabel: '1 bowl (150g)', servingGrams: 150, calories: 168, protein: 3.9, carbs: 35.0, fat: 1.4, fiber: 2.7 },
  { id: 'f-oats', name: 'Rolled Oats (Dry)', category: 'grains', servingLabel: '50g', servingGrams: 50, calories: 190, protein: 6.8, carbs: 33.0, fat: 3.5, fiber: 5.0 },
  { id: 'f-quinoa', name: 'Cooked Quinoa', category: 'grains', servingLabel: '1 cup (185g)', servingGrams: 185, calories: 222, protein: 8.1, carbs: 39.0, fat: 3.6, fiber: 5.2 },
  { id: 'f-bread-wheat', name: 'Whole Wheat Bread', category: 'grains', servingLabel: '2 slices (60g)', servingGrams: 60, calories: 150, protein: 6.5, carbs: 26.0, fat: 2.2, fiber: 4.0 },
  { id: 'f-bread-white', name: 'White Bread', category: 'grains', servingLabel: '2 slices (55g)', servingGrams: 55, calories: 145, protein: 4.5, carbs: 28.0, fat: 1.8, fiber: 1.2 },
  { id: 'f-sweet-potato', name: 'Sweet Potato (Boiled)', category: 'grains', servingLabel: '1 medium (150g)', servingGrams: 150, calories: 135, protein: 2.4, carbs: 31.0, fat: 0.2, fiber: 4.5 },
  { id: 'f-potato', name: 'Potato (Boiled)', category: 'grains', servingLabel: '1 medium (150g)', servingGrams: 150, calories: 130, protein: 3.0, carbs: 30.0, fat: 0.2, fiber: 2.8 },
  { id: 'f-pasta', name: 'Cooked Pasta', category: 'grains', servingLabel: '1 bowl (150g)', servingGrams: 150, calories: 210, protein: 7.5, carbs: 42.0, fat: 1.3, fiber: 2.5 },
  { id: 'f-muesli', name: 'Protein Muesli', category: 'grains', servingLabel: '50g', servingGrams: 50, calories: 195, protein: 7.5, carbs: 32.0, fat: 4.0, fiber: 4.5 },

  // Fruits
  { id: 'f-banana', name: 'Banana', category: 'fruits', servingLabel: '1 medium (118g)', servingGrams: 118, calories: 105, protein: 1.3, carbs: 27.0, fat: 0.4, fiber: 3.1 },
  { id: 'f-apple', name: 'Apple', category: 'fruits', servingLabel: '1 medium (180g)', servingGrams: 180, calories: 95, protein: 0.5, carbs: 25.0, fat: 0.3, fiber: 4.4 },
  { id: 'f-mango', name: 'Mango', category: 'fruits', servingLabel: '1 cup (165g)', servingGrams: 165, calories: 99, protein: 1.4, carbs: 25.0, fat: 0.6, fiber: 2.6 },
  { id: 'f-papaya', name: 'Papaya', category: 'fruits', servingLabel: '1 bowl (150g)', servingGrams: 150, calories: 65, protein: 0.7, carbs: 16.0, fat: 0.4, fiber: 2.6 },
  { id: 'f-orange', name: 'Orange', category: 'fruits', servingLabel: '1 medium (130g)', servingGrams: 130, calories: 62, protein: 1.2, carbs: 15.4, fat: 0.2, fiber: 3.1 },
  { id: 'f-watermelon', name: 'Watermelon', category: 'fruits', servingLabel: '1 bowl (200g)', servingGrams: 200, calories: 60, protein: 1.2, carbs: 15.0, fat: 0.3, fiber: 0.8 },
  { id: 'f-avocado', name: 'Avocado', category: 'fruits', servingLabel: '1/2 fruit (75g)', servingGrams: 75, calories: 120, protein: 1.5, carbs: 6.4, fat: 11.0, fiber: 5.0 },
  { id: 'f-dates', name: 'Dates (Khajoor)', category: 'fruits', servingLabel: '3 pieces (24g)', servingGrams: 24, calories: 67, protein: 0.5, carbs: 18.0, fat: 0.1, fiber: 1.6 },

  // Vegetables
  { id: 'f-broccoli', name: 'Steamed Broccoli', category: 'vegetables', servingLabel: '1 cup (100g)', servingGrams: 100, calories: 35, protein: 2.4, carbs: 7.2, fat: 0.4, fiber: 3.3 },
  { id: 'f-spinach', name: 'Spinach (Palak)', category: 'vegetables', servingLabel: '100g', servingGrams: 100, calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2 },
  { id: 'f-salad', name: 'Mixed Green Salad', category: 'vegetables', servingLabel: '1 bowl (150g)', servingGrams: 150, calories: 35, protein: 1.8, carbs: 6.5, fat: 0.4, fiber: 2.8 },
  { id: 'f-cucumber', name: 'Cucumber', category: 'vegetables', servingLabel: '1 medium (150g)', servingGrams: 150, calories: 23, protein: 1.0, carbs: 5.4, fat: 0.2, fiber: 0.8 },
  { id: 'f-mixed-veg', name: 'Mixed Stir-Fry Veggies', category: 'vegetables', servingLabel: '1 bowl (150g)', servingGrams: 150, calories: 95, protein: 3.0, carbs: 12.0, fat: 4.0, fiber: 4.2 },

  // Snacks, Nuts & Fats
  { id: 'f-peanut-butter', name: 'Peanut Butter', category: 'snacks', servingLabel: '1 tbsp (16g)', servingGrams: 16, calories: 95, protein: 4.0, carbs: 3.2, fat: 8.0, fiber: 1.0 },
  { id: 'f-almonds', name: 'Almonds (Badam)', category: 'snacks', servingLabel: '10 pieces (12g)', servingGrams: 12, calories: 70, protein: 2.6, carbs: 2.6, fat: 6.0, fiber: 1.5 },
  { id: 'f-walnuts', name: 'Walnuts (Akhrot)', category: 'snacks', servingLabel: '5 halves (14g)', servingGrams: 14, calories: 92, protein: 2.1, carbs: 1.9, fat: 9.1, fiber: 0.9 },
  { id: 'f-peanuts', name: 'Roasted Peanuts', category: 'snacks', servingLabel: '30g', servingGrams: 30, calories: 175, protein: 7.5, carbs: 5.0, fat: 14.8, fiber: 2.5 },
  { id: 'f-cashews', name: 'Cashews (Kaju)', category: 'snacks', servingLabel: '10 pieces (15g)', servingGrams: 15, calories: 85, protein: 2.7, carbs: 4.5, fat: 6.6, fiber: 0.5 },
  { id: 'f-makhana', name: 'Roasted Makhana', category: 'snacks', servingLabel: '1 cup (30g)', servingGrams: 30, calories: 110, protein: 2.9, carbs: 22.0, fat: 1.0, fiber: 2.2 },
  { id: 'f-dark-choc', name: 'Dark Chocolate (70%+)', category: 'snacks', servingLabel: '2 squares (20g)', servingGrams: 20, calories: 118, protein: 1.6, carbs: 9.0, fat: 8.5, fiber: 2.2 },
  { id: 'f-honey', name: 'Honey', category: 'snacks', servingLabel: '1 tbsp (21g)', servingGrams: 21, calories: 64, protein: 0.1, carbs: 17.3, fat: 0, fiber: 0 },

  // Beverages
  { id: 'f-chai', name: 'Masala Chai (Milk + Sugar)', category: 'beverages', servingLabel: '1 cup (150ml)', servingGrams: 150, calories: 85, protein: 2.5, carbs: 12.0, fat: 2.8, fiber: 0 },
  { id: 'f-black-coffee', name: 'Black Coffee (No Sugar)', category: 'beverages', servingLabel: '1 cup (240ml)', servingGrams: 240, calories: 5, protein: 0.3, carbs: 0.5, fat: 0, fiber: 0 },
  { id: 'f-green-tea', name: 'Green Tea', category: 'beverages', servingLabel: '1 cup (240ml)', servingGrams: 240, calories: 2, protein: 0, carbs: 0.4, fat: 0, fiber: 0 },
  { id: 'f-coconut-water', name: 'Coconut Water (Fresh)', category: 'beverages', servingLabel: '1 glass (250ml)', servingGrams: 250, calories: 48, protein: 1.8, carbs: 9.5, fat: 0.5, fiber: 2.5 },
  { id: 'f-lassi-sweet', name: 'Sweet Lassi', category: 'beverages', servingLabel: '1 glass (250ml)', servingGrams: 250, calories: 185, protein: 6.0, carbs: 26.0, fat: 6.5, fiber: 0 },
  { id: 'f-buttermilk', name: 'Chaas / Spiced Buttermilk', category: 'beverages', servingLabel: '1 glass (250ml)', servingGrams: 250, calories: 45, protein: 2.8, carbs: 4.5, fat: 1.5, fiber: 0 },

  // Supplements
  { id: 'f-whey', name: 'Whey Protein (1 Scoop)', category: 'supplements', servingLabel: '1 scoop (32g)', servingGrams: 32, calories: 125, protein: 24.0, carbs: 3.0, fat: 1.5, fiber: 0.5 },
  { id: 'f-whey-iso', name: 'Whey Isolate (1 Scoop)', category: 'supplements', servingLabel: '1 scoop (30g)', servingGrams: 30, calories: 112, protein: 26.0, carbs: 1.0, fat: 0.4, fiber: 0 },
  { id: 'f-mass-gainer', name: 'Mass Gainer (1 Scoop)', category: 'supplements', servingLabel: '1 scoop (100g)', servingGrams: 100, calories: 380, protein: 18.0, carbs: 72.0, fat: 2.5, fiber: 2.0 },
  { id: 'f-protein-bar', name: 'Protein Bar', category: 'supplements', servingLabel: '1 bar (60g)', servingGrams: 60, calories: 220, protein: 20.0, carbs: 22.0, fat: 7.0, fiber: 5.0 },
  { id: 'f-creatine', name: 'Creatine Monohydrate', category: 'supplements', servingLabel: '1 scoop (5g)', servingGrams: 5, calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
];
