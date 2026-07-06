import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { analyzeFoodForNutrition, NutritionInfo } from '../services/geminiService';
import ImageUploader from '../components/ImageUploader';
import Loader from '../components/Loader';
import NutritionChart from '../components/NutritionChart';

export interface Meal extends NutritionInfo {
    id: string;
    timestamp: string;
    imageUrl: string;
}

export interface DailyGoals {
    calories: number;
    protein: number;
    carbohydrates: number;
    fat: number;
}

const usePersistentState = <T,>(key: string, defaultValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
    const [state, setState] = useState<T>(() => {
        try {
            const storedValue = window.localStorage.getItem(key);
            return storedValue ? JSON.parse(storedValue) : defaultValue;
        } catch (error) {
            console.error("Error reading from localStorage", error);
            return defaultValue;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            console.error("Error writing to localStorage", error);
        }
    }, [key, state]);

    return [state, setState];
};

const isSameDay = (d1: Date, d2: Date) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

const TrashIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

const NutritionTracker: React.FC = () => {
    const [meals, setMeals] = usePersistentState<Meal[]>('nutrition-meals', []);
    const [goals, setGoals] = usePersistentState<DailyGoals>('nutrition-goals', { calories: 2000, protein: 100, carbohydrates: 250, fat: 70 });
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [currentImage, setCurrentImage] = useState<{ base64: string, url: string, file: File } | null>(null);
    const [imageUploaderKey, setImageUploaderKey] = useState(Date.now());

    const handleImageSelect = useCallback((file: File, base64: string, url: string) => {
        setCurrentImage({ file, base64, url });
        setError(null);
    }, []);

    const handleClearImage = useCallback(() => {
        setCurrentImage(null);
        setImageUploaderKey(Date.now());
    }, []);

    const handleAddMeal = async () => {
        if (!currentImage) {
            setError("Please upload an image of your meal.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const nutritionInfo = await analyzeFoodForNutrition(currentImage.base64, currentImage.file.type);
            const newMeal: Meal = {
                ...nutritionInfo,
                id: crypto.randomUUID(),
                timestamp: new Date().toISOString(),
                imageUrl: currentImage.url
            };
            setMeals(prevMeals => [...prevMeals, newMeal]);
            handleClearImage(); // Clear uploader after success
        } catch (e) {
            setError(e instanceof Error ? e.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteMeal = (mealId: string) => {
        setMeals(prevMeals => prevMeals.filter(meal => meal.id !== mealId));
    };

    const handleGoalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setGoals(prev => ({ ...prev, [name]: Number(value) || 0 }));
    }

    const todayMeals = useMemo(() => {
        const today = new Date();
        return meals.filter(meal => isSameDay(new Date(meal.timestamp), today)).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [meals]);

    return (
        <div className="max-w-7xl mx-auto animate-fade-in">
            <div className="text-center mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold font-poppins text-stone-800">Nutrition Tracker</h1>
                <p className="text-stone-600 mt-2">Log your Indian meals with a photo to track your nutrition against your daily goals.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
                {/* Main Content */}
                <div className="lg:col-span-3 space-y-8">
                    <div className="bg-white/70 backdrop-blur-sm border border-amber-200 p-4 sm:p-6 rounded-2xl shadow-lg">
                        <h2 className="text-xl font-bold font-poppins text-stone-700 mb-4">Your Progress</h2>
                        <NutritionChart meals={meals} goals={goals} />
                    </div>
                    <div className="bg-white/70 backdrop-blur-sm border border-amber-200 p-4 sm:p-6 rounded-2xl shadow-lg">
                        <h2 className="text-xl font-bold font-poppins text-stone-700 mb-4">Today's Meals</h2>
                        {todayMeals.length > 0 ? (
                            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                                {todayMeals.map(meal => (
                                    <div key={meal.id} className="flex items-center gap-4 p-3 bg-amber-50/70 rounded-xl animate-slide-in">
                                        <img src={meal.imageUrl} alt={meal.foodName} className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
                                        <div className="flex-grow">
                                            <h3 className="font-bold text-stone-800">{meal.foodName}</h3>
                                            <p className="text-sm text-stone-600 font-semibold">{meal.calories} kcal</p>
                                            <div className="flex gap-x-3 gap-y-1 text-xs text-stone-500 mt-1 flex-wrap">
                                                <span>P: {meal.macroNutrients.protein.toFixed(1)}g</span>
                                                <span>C: {meal.macroNutrients.carbohydrates.toFixed(1)}g</span>
                                                <span>F: {meal.macroNutrients.fat.toFixed(1)}g</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteMeal(meal.id)}
                                            className="p-2 rounded-full text-stone-500 hover:bg-red-100 hover:text-red-600 transition-colors"
                                            aria-label={`Delete ${meal.foodName}`}
                                        >
                                            <TrashIcon />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-stone-500 mt-2 text-center py-4">No meals logged for today yet. Add one to get started!</p>
                        )}
                    </div>
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-2 space-y-8 lg:sticky lg:top-24">
                    <div className="bg-white/70 backdrop-blur-sm border border-amber-200 p-4 sm:p-6 rounded-2xl shadow-lg">
                        <h2 className="text-xl font-bold font-poppins text-stone-700 mb-4">Log a Meal</h2>
                        <ImageUploader key={imageUploaderKey} onImageSelect={handleImageSelect} onClearImage={handleClearImage} />
                        {error && <p className="text-red-600 text-sm mt-2 text-center">{error}</p>}
                        {isLoading && <div className="mt-4"><Loader message="Analyzing your meal..." /></div>}
                        <button onClick={handleAddMeal} disabled={isLoading || !currentImage} className="w-full mt-4 bg-orange-500 text-white font-bold py-2.5 px-4 rounded-xl shadow-md hover:bg-orange-600 disabled:bg-stone-400 disabled:cursor-not-allowed transition-colors">
                            {isLoading ? 'Analyzing...' : 'Log Meal'}
                        </button>
                    </div>
                    <div className="bg-white/70 backdrop-blur-sm border border-amber-200 p-4 sm:p-6 rounded-2xl shadow-lg">
                        <h2 className="text-xl font-bold font-poppins text-stone-700 mb-4">Daily Goals</h2>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            {Object.entries(goals).map(([key, value]) => (
                                <div key={key}>
                                    <label htmlFor={key} className="block font-medium text-stone-600 capitalize">{key}</label>
                                    <input
                                        type="number"
                                        id={key}
                                        name={key}
                                        value={value}
                                        onChange={handleGoalChange}
                                        className="mt-1 block w-full px-2 py-1.5 bg-white border border-stone-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                    />
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-stone-500 mt-3 text-center">Your goals are saved automatically.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NutritionTracker;