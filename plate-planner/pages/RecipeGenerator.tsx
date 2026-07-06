import React, { useState, useCallback } from 'react';
import { generateRecipeFromImage, generateRecipeFromText, Recipe } from '../services/geminiService';
import ImageUploader from '../components/ImageUploader';
import Loader from '../components/Loader';
import RecipeCard from '../components/RecipeCard';

const commonIngredients = ['Onion', 'Tomato', 'Garlic', 'Ginger', 'Potato', 'Paneer', 'Chicken', 'Lentils (Dal)', 'Chickpeas', 'Spinach', 'Cauliflower', 'Bell Pepper (Capsicum)', 'Green Chilies', 'Coriander Leaves', 'Yogurt (Dahi)'];

const RecipeGenerator: React.FC = () => {
    const [image, setImage] = useState<{ file: File; base64: string; url: string } | null>(null);
    const [manualIngredients, setManualIngredients] = useState<string>('');
    const [mood, setMood] = useState<string>('');
    const [allergies, setAllergies] = useState<string>('');
    const [recipe, setRecipe] = useState<Recipe | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [imageUploaderKey, setImageUploaderKey] = useState(Date.now());

    const handleImageSelect = useCallback((file: File, base64: string, url: string) => {
        setImage({ file, base64, url });
        setManualIngredients('');
        setRecipe(null);
        setError(null);
    }, []);

    const handleClearImage = useCallback(() => {
        setImage(null);
        setRecipe(null);
        setImageUploaderKey(Date.now());
    }, []);

    const handleManualIngredientsChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setManualIngredients(value);
        if (value && image) {
            setImage(null);
            setImageUploaderKey(Date.now());
        }
    };
    
    const handleIngredientSuggestionClick = (ingredient: string) => {
        if (image) {
            setImage(null);
            setImageUploaderKey(Date.now());
        }
        setManualIngredients(prev => prev ? `${prev}, ${ingredient}` : ingredient);
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!image && !manualIngredients.trim()) {
            setError("Please upload an image or enter ingredients manually.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setRecipe(null);

        try {
            let generatedRecipe;
            if (manualIngredients.trim()) {
                generatedRecipe = await generateRecipeFromText(manualIngredients, mood, allergies);
            } else if (image) {
                const mimeType = image.file.type;
                generatedRecipe = await generateRecipeFromImage(image.base64, mimeType, mood, allergies);
            } else {
                throw new Error("No ingredients provided.");
            }
            setRecipe(generatedRecipe);
        } catch (e) {
            setError(e instanceof Error ? e.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            <div className="text-center mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold font-poppins text-stone-800">Generate an Indian Recipe</h1>
                <p className="text-stone-600 mt-2">Show me your ingredients, tell me your mood, and I'll create something authentically Indian and delicious for you.</p>
            </div>
            
            <div className="bg-white/70 backdrop-blur-sm border border-amber-200 p-4 sm:p-6 md:p-8 rounded-2xl shadow-lg">
                <form onSubmit={handleSubmit} className="space-y-8">
                    <fieldset>
                        <legend className="block text-lg font-semibold font-poppins text-stone-800 mb-2">1. Provide Ingredients</legend>
                        <p className="text-sm text-stone-500 mb-4">Either upload a photo or type them in.</p>
                        <div className="space-y-4">
                            <ImageUploader key={imageUploaderKey} onImageSelect={handleImageSelect} onClearImage={handleClearImage} />
                            
                            <div className="flex items-center">
                                <div className="flex-grow border-t border-stone-200"></div>
                                <span className="flex-shrink mx-4 text-sm font-medium text-stone-500">OR</span>
                                <div className="flex-grow border-t border-stone-200"></div>
                            </div>

                            <div>
                                <label htmlFor="manual-ingredients" className="sr-only">Enter ingredients manually</label>
                                <textarea
                                    id="manual-ingredients"
                                    rows={4}
                                    value={manualIngredients}
                                    onChange={handleManualIngredientsChange}
                                    placeholder="e.g., tomatoes, onions, paneer,..."
                                    className="mt-1 block w-full px-3 py-2 bg-white border border-stone-300 rounded-xl shadow-sm placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                />
                                <div className="mt-3">
                                    <p className="text-xs text-stone-500 mb-2">Quick add common ingredients:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {commonIngredients.map(ing => (
                                            <button
                                                type="button"
                                                key={ing}
                                                onClick={() => handleIngredientSuggestionClick(ing)}
                                                className="text-xs bg-teal-100 text-teal-800 font-medium py-1 px-2.5 rounded-full hover:bg-teal-200 transition-colors"
                                            >
                                                {ing}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </fieldset>
                    
                    <fieldset>
                        <legend className="block text-lg font-semibold font-poppins text-stone-800 mb-2">2. Set Preferences</legend>
                        <p className="text-sm text-stone-500 mb-4">Let us know how you're feeling and what to avoid.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                            <div>
                                <label htmlFor="mood" className="block text-sm font-medium text-stone-700">What's your mood?</label>
                                <input
                                    type="text"
                                    id="mood"
                                    value={mood}
                                    onChange={(e) => setMood(e.target.value)}
                                    placeholder="e.g., Spicy, comforting, festive..."
                                    className="mt-1 block w-full px-3 py-2 bg-white border border-stone-300 rounded-xl shadow-sm placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                />
                            </div>
                            <div>
                                <label htmlFor="allergies" className="block text-sm font-medium text-stone-700">Any allergies or dietary restrictions?</label>
                                <input
                                    type="text"
                                    id="allergies"
                                    value={allergies}
                                    onChange={(e) => setAllergies(e.target.value)}
                                    placeholder="e.g., No dairy, gluten-free, no peanuts..."
                                    className="mt-1 block w-full px-3 py-2 bg-white border border-stone-300 rounded-xl shadow-sm placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                />
                            </div>
                        </div>
                    </fieldset>

                    <div>
                         <button
                            type="submit"
                            disabled={isLoading || (!image && !manualIngredients.trim())}
                            className="w-full bg-orange-500 text-white font-bold py-3 px-6 rounded-xl shadow-md hover:bg-orange-600 disabled:bg-stone-400 disabled:cursor-not-allowed transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                        >
                            {isLoading ? 'Generating...' : 'Create My Recipe'}
                        </button>
                    </div>
                </form>
            </div>

            {isLoading && (
                <div className="mt-8">
                    <Loader message="Crafting your custom recipe..." />
                </div>
            )}
            {error && (
                <div className="mt-8 text-center bg-red-100 text-red-700 p-4 rounded-xl">
                    <p className="font-bold">An Error Occurred</p>
                    <p>{error}</p>
                </div>
            )}
            {recipe && (
                <div className="mt-8">
                    <RecipeCard recipe={recipe} />
                </div>
            )}
        </div>
    );
};

export default RecipeGenerator;