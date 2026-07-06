import React from 'react';
import { Page } from '../App';

interface HomePageProps {
    onNavigate: (page: Page) => void;
}

const RecipeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
    </svg>
);
  
const NutritionIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-teal-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20V10"></path>
        <path d="M18 20V4"></path>
        <path d="M6 20V16"></path>
    </svg>
);
  
const FeatureCard: React.FC<{ title: string; description: string; icon: React.ReactNode; onClick: () => void; disabled?: boolean; delay: string }> = ({ title, description, icon, onClick, disabled, delay }) => {
    return (
        <div
            onClick={!disabled ? onClick : undefined}
            className={`bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center text-center transform transition-all duration-300 border-2 border-transparent ${disabled ? 'opacity-60 cursor-not-allowed bg-stone-50' : 'hover:scale-105 hover:shadow-xl hover:border-orange-400 cursor-pointer'} animate-bounce-in`}
            style={{ animationDelay: delay }}
        >
            <div className="mb-4">{icon}</div>
            <h3 className="text-xl font-bold font-poppins text-stone-800">{title}</h3>
            <p className="text-stone-500 mt-2 text-sm">{description}</p>
            {disabled && <span className="mt-4 text-xs font-semibold text-red-600 bg-red-100 px-2 py-1 rounded-full">Coming Soon</span>}
        </div>
    );
};

const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
    return (
        <div className="text-center animate-fade-in">
            <h1 className="text-4xl sm:text-5xl font-extrabold font-poppins text-stone-800 mb-4">Your Personal Indian Kitchen Assistant</h1>
            <p className="text-lg text-stone-600 max-w-2xl mx-auto mb-12">
                Discover authentic Indian recipes from ingredients you have, or track your nutritional goals with ease. Let AI transform your culinary and wellness journey.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
                <FeatureCard
                    title="Recipe Generator"
                    description="Upload a photo of your ingredients and get a custom Indian recipe based on your mood and dietary needs."
                    icon={<RecipeIcon />}
                    onClick={() => onNavigate('recipe')}
                    delay="0s"
                />
                <FeatureCard
                    title="Nutrition Tracker"
                    description="Snap a picture of your Indian meal, from dosa to biryani, to automatically log calories and macronutrients."
                    icon={<NutritionIcon />}
                    onClick={() => onNavigate('nutrition')}
                    delay="0.1s"
                />
            </div>
        </div>
    );
};

export default HomePage;