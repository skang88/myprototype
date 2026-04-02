'use client';
import { useState, useTransition, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useFormState } from 'react-dom';
import { useToast } from '@/hooks/use-toast';
import { identifyIngredientsAction, generateRecipeAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Ingredient as IdentifiedIngredient, Recipe as GeneratedRecipe } from '@/lib/types';
import {
  Camera,
  Upload,
  Sparkles,
  Trash2,
  Plus,
  BookMarked,
  Save,
  Pencil,
  RotateCcw,
  Loader2,
  List,
} from 'lucide-react';

type Step = 'upload' | 'editIngredients' | 'displayRecipe';

export function PageClient() {
  const [step, setStep] = useState<Step>('upload');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [ingredients, setIngredients] = useState<IdentifiedIngredient[]>([]);
  const [recipe, setRecipe] = useState<GeneratedRecipe | null>(null);
  const [savedRecipes, setSavedRecipes] = useState<GeneratedRecipe[]>([]);
  const [isEditingRecipe, setIsEditingRecipe] = useState(false);

  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [identifyState, identifyFormAction] = useFormState(identifyIngredientsAction, null);
  const [generateState, generateFormAction] = useFormState(generateRecipeAction, null);

  const [isIdentifyPending, startIdentifyTransition] = useTransition();
  const [isGeneratePending, startGenerateTransition] = useTransition();

  useEffect(() => {
    if (identifyState?.data) {
      const identified = identifyState.data.ingredients.map((ing, index) => ({
        id: `ing-${Date.now()}-${index}`,
        ...ing,
      }));
      setIngredients(identified);
      setStep('editIngredients');
    }
    if (identifyState?.error) {
      toast({
        variant: 'destructive',
        title: 'Oh no! Something went wrong.',
        description: identifyState.error,
      });
      setPhotoPreview(null);
    }
  }, [identifyState, toast]);

  useEffect(() => {
    if (generateState?.data) {
      const newRecipe = { id: `recipe-${Date.now()}`, ...generateState.data };
      setRecipe(newRecipe);
      setStep('displayRecipe');
      setIsEditingRecipe(false);
    }
    if (generateState?.error) {
      toast({
        variant: 'destructive',
        title: 'Oh no! Something went wrong.',
        description: generateState.error,
      });
    }
  }, [generateState, toast]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleIdentifySubmit = (formData: FormData) => {
    if (!photoPreview) {
      toast({
        variant: 'destructive',
        title: 'No photo selected',
        description: 'Please select a photo of your ingredients first.',
      });
      return;
    }
    formData.set('photoDataUri', photoPreview);
    startIdentifyTransition(() => {
      identifyFormAction(formData);
    });
  };

  const handleGenerateSubmit = (formData: FormData) => {
    startGenerateTransition(() => {
      generateFormAction(formData);
    });
  };

  const handleIngredientChange = (id: string, field: 'ingredient' | 'quantity', value: string) => {
    setIngredients(prev =>
      prev.map(ing => (ing.id === id ? { ...ing, [field]: value } : ing))
    );
  };

  const addIngredient = () => {
    setIngredients(prev => [
      ...prev,
      { id: `new-${Date.now()}`, ingredient: '', quantity: '' },
    ]);
  };

  const removeIngredient = (id: string) => {
    setIngredients(prev => prev.filter(ing => ing.id !== id));
  };
  
  const handleRecipeFieldChange = (field: 'recipeName' | 'ingredients' | 'instructions', value: any) => {
    if (!recipe) return;
    setRecipe({ ...recipe, [field]: value });
  };
  
  const handleSaveRecipe = () => {
    if (!recipe) return;
    if (savedRecipes.some(r => r.id === recipe.id)) {
        setSavedRecipes(savedRecipes.map(r => r.id === recipe.id ? recipe : r));
        toast({ title: 'Recipe updated!', description: `"${recipe.recipeName}" has been updated in your saved recipes.` });
    } else {
        setSavedRecipes([...savedRecipes, recipe]);
        toast({ title: 'Recipe saved!', description: `"${recipe.recipeName}" has been added to your saved recipes.` });
    }
    setIsEditingRecipe(false);
  };
  
  const loadSavedRecipe = (savedRecipe: GeneratedRecipe) => {
    setRecipe(savedRecipe);
    setStep('displayRecipe');
    setIsEditingRecipe(false);
  };

  const reset = () => {
    setStep('upload');
    setPhotoPreview(null);
    setIngredients([]);
    setRecipe(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  };
  
  const placeholderImage = PlaceHolderImages.find(p => p.id === 'ingredient-placeholder');

  const isLoading = isIdentifyPending || isGeneratePending;

  return (
    <div className="container mx-auto max-w-5xl py-8 px-4">
      {isLoading && (
        <div className="fixed inset-0 bg-background/80 flex items-center justify-center z-50">
          <div className="text-center space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
              <p className="text-lg font-semibold">{isIdentifyPending ? 'Analyzing your photo...' : 'Generating your recipe...'}</p>
              <p className="text-muted-foreground">{isIdentifyPending ? 'Identifying ingredients and quantities.' : 'Crafting instructions and perfecting your dish.'}</p>
          </div>
        </div>
      )}

      {step === 'upload' && (
        <Card className="w-full text-center shadow-lg animate-in fade-in-50">
          <CardHeader>
            <CardTitle className="text-3xl font-headline">Snap. Cook. Enjoy.</CardTitle>
            <CardDescription className="text-lg">Upload a photo of your ingredients and let our AI create a recipe for you!</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={handleIdentifySubmit}>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" ref={fileInputRef} />
              <div
                className="relative w-full aspect-video rounded-lg border-2 border-dashed border-border hover:border-primary transition-colors cursor-pointer flex items-center justify-center bg-muted/20"
                onClick={() => fileInputRef.current?.click()}
                data-ai-hint={placeholderImage?.imageHint}
              >
                {photoPreview ? (
                  <Image src={photoPreview} alt="Ingredient preview" fill style={{ objectFit: 'contain' }} className="p-2" />
                ) : (
                  <div className="text-center text-muted-foreground">
                    <Camera className="h-12 w-12 mx-auto" />
                    <p className="mt-2 font-semibold">Click to upload or drag & drop</p>
                    <p className="text-sm">PNG, JPG, WEBP up to 10MB</p>
                  </div>
                )}
              </div>
              <Button type="submit" size="lg" className="mt-6" disabled={!photoPreview}>
                <Sparkles className="mr-2" />
                Analyze Ingredients
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {step === 'editIngredients' && photoPreview && (
        <div className="grid md:grid-cols-2 gap-8 animate-in fade-in-50">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Your Photo</CardTitle>
            </CardHeader>
            <CardContent>
              <Image src={photoPreview} alt="Ingredients" width={800} height={600} className="rounded-lg" />
            </CardContent>
            <CardFooter>
                 <Button variant="outline" onClick={reset}><RotateCcw className="mr-2"/>Start Over</Button>
            </CardFooter>
          </Card>
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Identified Ingredients</CardTitle>
              <CardDescription>Review and edit the ingredients before we generate your recipe.</CardDescription>
            </CardHeader>
            <CardContent>
              <form action={handleGenerateSubmit} className="space-y-4">
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {ingredients.map((ing, index) => (
                    <div key={ing.id} className="flex items-center gap-2">
                      <Input
                        name="ingredients[]"
                        value={ing.ingredient}
                        onChange={e => handleIngredientChange(ing.id, 'ingredient', e.target.value)}
                        placeholder="Ingredient"
                        className="flex-grow"
                      />
                      <Input
                        value={ing.quantity}
                        onChange={e => handleIngredientChange(ing.id, 'quantity', e.target.value)}
                        placeholder="Quantity"
                        className="w-1/3"
                      />
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeIngredient(ing.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button type="button" variant="outline" onClick={addIngredient} className="w-full">
                  <Plus className="mr-2" /> Add Ingredient
                </Button>
                <Button type="submit" size="lg" className="w-full">
                  <Sparkles className="mr-2" /> Generate Recipe
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {step === 'displayRecipe' && recipe && (
        <div className='animate-in fade-in-50'>
            <div className="flex justify-between items-start mb-6">
                <div>
                    {!isEditingRecipe ? (
                        <h1 className="text-4xl font-bold font-headline">{recipe.recipeName}</h1>
                    ) : (
                        <Input value={recipe.recipeName} onChange={(e) => handleRecipeFieldChange('recipeName', e.target.value)} className="text-4xl font-bold h-auto p-0 border-0 shadow-none focus-visible:ring-0" />
                    )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={reset}><RotateCcw className="mr-2"/>Start Over</Button>
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="outline"><BookMarked className="mr-2"/>Saved ({savedRecipes.length})</Button>
                    </SheetTrigger>
                    <SheetContent>
                      <SheetHeader><SheetTitle>Saved Recipes</SheetTitle></SheetHeader>
                      <ScrollArea className="h-[calc(100%-4rem)]">
                        <div className="p-4 space-y-2">
                          {savedRecipes.length > 0 ? savedRecipes.map(r => (
                              <Button key={r.id} variant="ghost" className="w-full justify-start" onClick={() => loadSavedRecipe(r)}>
                                {r.recipeName}
                              </Button>
                          )) : <p className='text-muted-foreground text-sm p-4 text-center'>No saved recipes yet.</p>}
                        </div>
                      </ScrollArea>
                    </SheetContent>
                  </Sheet>
                  {isEditingRecipe ? (
                      <Button onClick={handleSaveRecipe}><Save className="mr-2"/>Save Changes</Button>
                  ) : (
                      <Button onClick={() => setIsEditingRecipe(true)}><Pencil className="mr-2"/>Edit</Button>
                  )}
                </div>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="md:col-span-1 shadow-lg">
                <CardHeader><CardTitle className="flex items-center gap-2"><List/>Ingredients</CardTitle></CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {recipe.ingredients.map((ing, index) => (
                      <li key={index} className="flex items-center">
                        {!isEditingRecipe ? (
                          <>
                            <span className="font-semibold w-2/5">{ing.quantity}</span>
                            <span>{ing.item}</span>
                          </>
                        ) : (
                           <div className='flex gap-2 w-full'>
                            <Input value={ing.quantity} onChange={e => {
                                const newIngredients = [...recipe.ingredients];
                                newIngredients[index].quantity = e.target.value;
                                handleRecipeFieldChange('ingredients', newIngredients);
                            }} className="w-1/3"/>
                             <Input value={ing.item} onChange={e => {
                                const newIngredients = [...recipe.ingredients];
                                newIngredients[index].item = e.target.value;
                                handleRecipeFieldChange('ingredients', newIngredients);
                            }} className="flex-grow"/>
                           </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              <Card className="md:col-span-2 shadow-lg">
                <CardHeader><CardTitle>Instructions</CardTitle></CardHeader>
                <CardContent>
                  {!isEditingRecipe ? (
                    <ol className="space-y-4 list-decimal list-inside">
                      {recipe.instructions.map((step, index) => (
                        <li key={index} className="leading-relaxed">{step}</li>
                      ))}
                    </ol>
                  ) : (
                     <Textarea value={recipe.instructions.join('\n\n')} onChange={e => handleRecipeFieldChange('instructions', e.target.value.split('\n\n'))} className="min-h-[400px] text-base"/>
                  )}
                </CardContent>
              </Card>
            </div>
        </div>
      )}
    </div>
  );
}
