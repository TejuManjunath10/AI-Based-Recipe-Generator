import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import RecipeGenerator from './pages/RecipeGenerator';
import NutritionTracker from './pages/NutritionTracker';
import Chatbot from './components/Chatbot';

export type Page = 'home' | 'recipe' | 'nutrition';

const App: React.FC = () => {
    const [currentPage, setCurrentPage] = useState<Page>('home');

    const navigate = useCallback((page: Page) => {
        setCurrentPage(page);
    }, []);

    const renderPage = () => {
        switch (currentPage) {
            case 'recipe':
                return <RecipeGenerator />;
            case 'nutrition':
                return <NutritionTracker />;
            case 'home':
            default:
                return <HomePage onNavigate={navigate} />;
        }
    };

    return (
        <div className="min-h-screen bg-amber-50 text-stone-800 flex flex-col selection:bg-orange-500 selection:text-white">
            <Header currentPage={currentPage} onNavigate={navigate} />
            <main className="flex-grow container mx-auto px-4 py-8">
                {renderPage()}
            </main>
            <Chatbot />
            <Footer />
        </div>
    );
};

export default App;