'use server';

import { identifyIngredientsFromPhoto } from '@/ai/flows/identify-ingredients-from-photo';
import { generateRecipeFromIngredients } from '@/ai/flows/generate-recipe-from-ingredients';
import { z } from 'zod';

const identifyIngredientsSchema = z.object({
  photoDataUri: z.string(),
});

export async function identifyIngredientsAction(prevState: any, formData: FormData) {
  try {
    const validatedFields = identifyIngredientsSchema.safeParse({
      photoDataUri: formData.get('photoDataUri'),
    });

    if (!validatedFields.success) {
      return { error: 'Invalid input.' };
    }

    const result = await identifyIngredientsFromPhoto(validatedFields.data);
    
    if (!result.ingredients || result.ingredients.length === 0) {
        return { error: "Could not identify any ingredients. Please try another photo." };
    }

    return { data: result };
  } catch (error) {
    console.error(error);
    return { error: 'An unexpected error occurred while identifying ingredients.' };
  }
}

const generateRecipeSchema = z.object({
    ingredients: z.array(z.string()),
});


export async function generateRecipeAction(prevState: any, formData: FormData) {
    try {
        const ingredients = formData.getAll('ingredients[]').map(String);
        
        const validatedFields = generateRecipeSchema.safeParse({
            ingredients,
        });

        if (!validatedFields.success) {
            return { error: 'Invalid ingredients list.' };
        }

        const result = await generateRecipeFromIngredients(validatedFields.data);
        return { data: result };

    } catch (error) {
        console.error(error);
        return { error: 'An unexpected error occurred while generating the recipe.' };
    }
}
