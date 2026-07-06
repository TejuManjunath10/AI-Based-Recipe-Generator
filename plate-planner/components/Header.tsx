import React from 'react';
import { Page } from '../App';

interface HeaderProps {
    currentPage: Page;
    onNavigate: (page: Page) => void;
}

const AppIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-500" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 8.539a3.5 3.5 0 1 0-7 0V18.5a3.5 3.5 0 1 0 7 0V8.539ZM15.25 15h-5.5a.75.75 0 0 1 0-1.5h5.5a.75.75 0 0 1 0 1.5Z" />
        <path d="M8.5 3.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM5 6.25a.75.75 0 0 1 .75-.75h5.5a.75.75 0 0 1 0 1.5H5.75A.75.75 0 0 1 5 6.25Z" />
    </svg>
);

const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
    return (
        <header className="w-full bg-amber-100/80 backdrop-blur-sm border-b border-amber-200 sticky top-0 z-50">
            <div className="container mx-auto px-4 py-3 flex items-center justify-between">
                <div 
                    className="flex items-center justify-center space-x-3 cursor-pointer"
                    onClick={() => onNavigate('home')}
                >
                    <AppIcon />
                    <h1 className="text-2xl font-bold font-poppins text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-500">
                        Plate Planner
                    </h1>
                </div>
                {currentPage !== 'home' && (
                    <button
                        onClick={() => onNavigate('home')}
                        className="bg-stone-200 text-stone-700 font-semibold py-2 px-4 rounded-lg shadow-sm hover:bg-stone-300 transition-colors duration-200 text-sm"
                    >
                        &larr; Home
                    </button>
                )}
            </div>
        </header>
    );
};

export default Header;