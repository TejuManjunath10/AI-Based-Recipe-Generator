import React, { useState } from 'react';
import { Recipe } from '../services/geminiService';

const RecipeCard: React.FC<{ recipe: Recipe }> = ({ recipe }) => {
    const [currentStep, setCurrentStep] = useState(0);

    const handleNextStep = () => {
        if (currentStep < recipe.steps.length) {
            setCurrentStep(currentStep + 1);
        }
    };
    
    const handleResetSteps = () => {
        setCurrentStep(0);
    }
    
    const handleWatchVideo = () => {
        const query = encodeURIComponent(recipe.youtubeSearchQuery);
        window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank');
    }

    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-bounce-in">
            <div className="p-4 sm:p-6 md:p-8">
                <h2 className="text-2xl sm:text-3xl font-extrabold font-poppins text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-500">{recipe.recipeName}</h2>
                <p className="mt-2 text-stone-600">{recipe.description}</p>
                <button
                    onClick={handleWatchVideo}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors shadow-sm"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                    Watch Tutorial
                </button>
            </div>
            <div className="bg-amber-50/50 p-4 sm:p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1 bg-white p-6 rounded-xl border border-amber-200">
                    <h3 className="text-xl font-bold font-poppins text-stone-700 border-b-2 border-orange-200 pb-2 mb-4">Ingredients</h3>
                    <ul className="space-y-2">
                        {recipe.ingredients.map((item, index) => (
                            <li key={index} className="flex items-center gap-3 text-stone-600">
                                <span className="text-orange-500">&#10003;</span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="md:col-span-2">
                    <h3 className="text-xl font-bold font-poppins text-stone-700 border-b-2 border-teal-300 pb-2 mb-4">Instructions</h3>
                    <div className="space-y-4">
                        {recipe.steps.slice(0, currentStep).map((step) => (
                             <div key={step.stepNumber} className="flex items-start gap-4 p-4 bg-white rounded-xl shadow-sm animate-slide-in border border-stone-100">
                                <div className="flex-shrink-0 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold font-poppins">{step.stepNumber}</div>
                                <p className="text-stone-700 flex-1 pt-0.5">{step.instruction}</p>
                            </div>
                        ))}
                    </div>
                    {currentStep < recipe.steps.length ? (
                        <button onClick={handleNextStep} className="mt-6 w-full bg-teal-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-teal-700 transition-colors shadow-md">
                            {currentStep === 0 ? 'Start Cooking' : 'Next Step'}
                        </button>
                    ) : (
                        <div className="text-center mt-6 p-4 bg-green-100 text-green-800 rounded-xl">
                            <p className="font-bold font-poppins">Enjoy your meal! 🎉</p>
                            <button onClick={handleResetSteps} className="mt-2 text-sm font-semibold text-orange-700 hover:underline">Start Over</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RecipeCard;