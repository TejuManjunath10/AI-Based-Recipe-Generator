import React, { useState, useMemo } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, TimeScale } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { DailyGoals, Meal } from '../pages/NutritionTracker';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, TimeScale);

interface NutritionChartProps {
    meals: Meal[];
    goals: DailyGoals;
}

const isSameDay = (d1: Date, d2: Date) => 
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

const NutritionChart: React.FC<NutritionChartProps> = ({ meals, goals }) => {
    const [view, setView] = useState<'daily' | 'weekly'>('daily');

    const todayMeals = useMemo(() => {
        const today = new Date();
        return meals.filter(meal => isSameDay(new Date(meal.timestamp), today));
    }, [meals]);

    const weeklyData = useMemo(() => {
        const data: { [key: string]: number } = {};
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const key = d.toLocaleDateString('en-US', { weekday: 'short' });
            data[key] = 0;
        }
        meals.forEach(meal => {
            const mealDate = new Date(meal.timestamp);
            const diffDays = Math.floor((today.getTime() - mealDate.getTime()) / (1000 * 3600 * 24));
            if (diffDays >= 0 && diffDays < 7) {
                 const key = mealDate.toLocaleDateString('en-US', { weekday: 'short' });
                 data[key] = (data[key] || 0) + meal.calories;
            }
        });
        return {
            labels: Object.keys(data),
            values: Object.values(data)
        };
    }, [meals]);

    const totalsToday = useMemo(() => {
        return todayMeals.reduce((acc, meal) => {
            acc.calories += meal.calories;
            acc.protein += meal.macroNutrients.protein;
            acc.carbohydrates += meal.macroNutrients.carbohydrates;
            acc.fat += meal.macroNutrients.fat;
            return acc;
        }, { calories: 0, protein: 0, carbohydrates: 0, fat: 0 });
    }, [todayMeals]);

    const dailyChartData = {
        labels: ['Calories', 'Protein (g)', 'Carbs (g)', 'Fat (g)'],
        datasets: [
            {
                label: 'Consumed',
                data: [totalsToday.calories, totalsToday.protein, totalsToday.carbohydrates, totalsToday.fat],
                backgroundColor: 'rgba(249, 115, 22, 0.8)',
                borderRadius: 6,
                borderColor: 'rgba(249, 115, 22, 1)',
                borderWidth: 2,
            },
            {
                label: 'Goal',
                data: [goals.calories, goals.protein, goals.carbohydrates, goals.fat],
                backgroundColor: 'rgba(20, 184, 166, 0.4)',
                borderRadius: 6,
                borderColor: 'rgba(20, 184, 166, 0.8)',
                borderWidth: 2,
            },
        ],
    };
    
    const weeklyChartData = {
        labels: weeklyData.labels,
        datasets: [
             {
                label: 'Calories Consumed',
                data: weeklyData.values,
                backgroundColor: 'rgba(13, 148, 136, 0.8)',
                borderRadius: 6,
                borderColor: 'rgba(13, 148, 136, 1)',
                borderWidth: 2,
            }
        ]
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            title: {
                display: true,
                text: view === 'daily' ? "Today's Nutrition vs. Goals" : "Last 7 Days Calorie Intake",
                font: {
                    family: 'Poppins',
                    size: 16,
                }
            },
        },
        scales: {
            y: {
                beginAtZero: true,
            },
        },
    };

    return (
        <div>
            <div className="flex justify-center mb-4 bg-amber-100 p-1 rounded-lg max-w-xs mx-auto">
                <button onClick={() => setView('daily')} className={`w-1/2 px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${view === 'daily' ? 'bg-white text-orange-600 shadow' : 'text-stone-600'}`}>Daily</button>
                <button onClick={() => setView('weekly')} className={`w-1/2 px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${view === 'weekly' ? 'bg-white text-teal-600 shadow' : 'text-stone-600'}`}>Weekly</button>
            </div>
            
            <div className="h-80">
                {view === 'daily' && <Bar options={options} data={dailyChartData} />}
                {view === 'weekly' && <Bar options={options} data={weeklyChartData} />}
            </div>
        </div>
    );
};

export default NutritionChart;