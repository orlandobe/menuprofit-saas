export type Restaurant = {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  currency: string;
  created_at: string;
};

export type Ingredient = {
  id: string;
  restaurant_id: string;
  name: string;
  unit: string;
  cost_per_unit: number;
  supplier: string | null;
  allergens: string[] | null;
  updated_at: string;
};

export type Dish = {
  id: string;
  restaurant_id: string;
  name: string;
  category: string | null;
  price: number;
  monthly_sales_estimate: number;
  description_it: string | null;
  description_en: string | null;
};

export type DishWithCost = Dish & {
  food_cost: number;
  margin: number;
  food_cost_percentage: number;
  engineering_category: 'Stella' | 'Cavallo da tiro' | 'Puzzle' | 'Cane';
};
