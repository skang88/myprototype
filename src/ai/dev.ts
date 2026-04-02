import { config } from 'dotenv';
config();

import '@/ai/flows/identify-ingredients-from-photo.ts';
import '@/ai/flows/generate-recipe-from-ingredients.ts';