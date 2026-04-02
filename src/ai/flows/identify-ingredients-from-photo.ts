'use server';
/**
 * @fileOverview A Genkit flow for identifying ingredients and their approximate quantities from a photo.
 *
 * - identifyIngredientsFromPhoto - A function that handles the ingredient identification process.
 * - IdentifyIngredientsFromPhotoInput - The input type for the identifyIngredientsFromPhoto function.
 * - IdentifyIngredientsFromPhotoOutput - The return type for the identifyIngredientsFromPhoto function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai'; // Required to specify the multi-modal model

// Input Schema
const IdentifyIngredientsFromPhotoInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of ingredients or a dish, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type IdentifyIngredientsFromPhotoInput = z.infer<typeof IdentifyIngredientsFromPhotoInputSchema>;

// Output Schema
const IngredientSchema = z.object({
  ingredient: z.string().describe('The name of the identified ingredient.'),
  quantity: z.string().describe('The approximate quantity of the ingredient (e.g., "2 large", "1 cup", "a handful").'),
});

const IdentifyIngredientsFromPhotoOutputSchema = z.object({
  ingredients: z.array(IngredientSchema).describe('A list of identified ingredients and their approximate quantities.'),
  confidenceScore: z.number().min(0).max(1).describe('A confidence score (0-1) for the overall ingredient identification. Higher is better.'),
  notes: z.string().optional().describe('Any additional notes or observations about the ingredients or photo.'),
});
export type IdentifyIngredientsFromPhotoOutput = z.infer<typeof IdentifyIngredientsFromPhotoOutputSchema>;

// Prompt definition
const prompt = ai.definePrompt({
  name: 'identifyIngredientsFromPhotoPrompt',
  input: {schema: IdentifyIngredientsFromPhotoInputSchema},
  output: {schema: IdentifyIngredientsFromPhotoOutputSchema},
  model: googleAI.model('gemini-2.5-flash-image'), // Specify the multi-modal model
  prompt: `You are an expert culinary assistant. Your task is to identify all visible ingredients and their approximate quantities from the provided photo.
Be as specific as possible with ingredient names and provide a practical, approximate quantity.
If you are unsure about an ingredient, still list it but provide a lower confidence score.
Always include a confidence score (between 0 and 1) for the overall identification.

Photo: {{media url=photoDataUri}}`,
});

// Flow definition
const identifyIngredientsFromPhotoFlow = ai.defineFlow(
  {
    name: 'identifyIngredientsFromPhotoFlow',
    inputSchema: IdentifyIngredientsFromPhotoInputSchema,
    outputSchema: IdentifyIngredientsFromPhotoOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!; // Genkit automatically parses the output to the defined schema
  }
);

// Wrapper function
export async function identifyIngredientsFromPhoto(input: IdentifyIngredientsFromPhotoInput): Promise<IdentifyIngredientsFromPhotoOutput> {
  return identifyIngredientsFromPhotoFlow(input);
}
