export type Ingredient = {
  id: string;
  ingredient: string;
  quantity: string;
};

export type Recipe = {
  id: string;
  recipeName: string;
  ingredients: {
    item: string;
    quantity: string;
  }[];
  instructions: string[];
};
