import { GoogleGenAI, Type, Chat } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// --- Recipe Generation ---

const fileToGenerativePart = (base64: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
};

export interface Recipe {
    recipeName: string;
    description: string;
    ingredients: string[];
    steps: { stepNumber: number; instruction: string }[];
    youtubeSearchQuery: string;
}

const recipeSchema = {
    type: Type.OBJECT,
    properties: {
        recipeName: { type: Type.STRING },
        description: { type: Type.STRING },
        ingredients: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
        },
        steps: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    stepNumber: { type: Type.INTEGER },
                    instruction: { type: Type.STRING }
                },
                required: ["stepNumber", "instruction"]
            }
        },
        youtubeSearchQuery: { type: Type.STRING }
    },
    required: ["recipeName", "description", "ingredients", "steps", "youtubeSearchQuery"]
};

export const generateRecipeFromImage = async (base64Image: string, mimeType: string, mood: string, allergies: string): Promise<Recipe> => {
    const imagePart = fileToGenerativePart(base64Image, mimeType);
    
    const textPart = {
        text: `You are an expert chef specializing in Indian cuisine. Analyze the ingredients in this image, ignoring common pantry items like salt, pepper, oil, and basic Indian spices (like turmeric, chili powder, cumin, coriander). The user is in a '${mood}' mood and has the following allergies: '${allergies}'. Based on this, generate a creative and authentic Indian recipe. The output must be a JSON object. Also, provide a good YouTube search query for a video tutorial of a similar Indian recipe.`
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: recipeSchema,
            }
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as Recipe;
    } catch (error) {
        console.error("Error generating recipe with Gemini API:", error);
        throw new Error("Failed to generate recipe. The AI model may be temporarily unavailable.");
    }
};

export const generateRecipeFromText = async (ingredients: string, mood: string, allergies: string): Promise<Recipe> => {
    const textPart = {
        text: `You are an expert chef specializing in Indian cuisine. The user has provided the following ingredients: "${ingredients}". The user is in a '${mood}' mood and has the following allergies: '${allergies}'. Based on this, generate a creative and authentic Indian recipe. The output must be a JSON object. Also, provide a good YouTube search query for a video tutorial of a similar Indian recipe.`
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: recipeSchema,
            }
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as Recipe;
    } catch (error) {
        console.error("Error generating recipe with Gemini API:", error);
        throw new Error("Failed to generate recipe. The AI model may be temporarily unavailable.");
    }
};

// --- Nutrition Analysis ---

export interface NutritionInfo {
    foodName: string;
    calories: number;
    macroNutrients: {
        protein: number;
        carbohydrates: number;
        fat: number;
    };
}

export const analyzeFoodForNutrition = async (base64Image: string, mimeType: string): Promise<NutritionInfo> => {
    const imagePart = fileToGenerativePart(base64Image, mimeType);

    const textPart = {
        text: "You are a professional nutritionist with expertise in Indian cuisine. Analyze the Indian food items in this image. Estimate the portion sizes and provide a detailed nutritional breakdown. Be specific about the dish if you recognize it (e.g., 'Vegetable Biryani', 'Paneer Butter Masala'). The output must be a JSON object."
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        foodName: { type: Type.STRING },
                        calories: { type: Type.INTEGER },
                        macroNutrients: {
                            type: Type.OBJECT,
                            properties: {
                                protein: { type: Type.NUMBER, description: "in grams" },
                                carbohydrates: { type: Type.NUMBER, description: "in grams" },
                                fat: { type: Type.NUMBER, description: "in grams" }
                            },
                            required: ["protein", "carbohydrates", "fat"]
                        }
                    },
                    required: ["foodName", "calories", "macroNutrients"]
                }
            }
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as NutritionInfo;
    } catch (error) {
        console.error("Error analyzing nutrition with Gemini API:", error);
        throw new Error("Failed to analyze meal. The AI model may be temporarily unavailable.");
    }
};

// --- Chatbot ---

let chatSession: Chat | null = null;

export const startChatSession = (): Chat => {
    if (chatSession) {
        return chatSession;
    }
    
    const systemInstruction = `You are the 'Plate Planner Assistant', a specialized AI support agent for the 'Plate Planner' web application. Your personality is helpful, patient, and encouraging. Your primary goal is to assist users by answering questions about the app's features, helping them troubleshoot issues, and guiding them to get the most out of their experience.

**//-- App Feature Breakdown --//**

*   **Recipe Generator:**
    *   **Core Function:** Creates authentic Indian recipes.
    *   **Input Methods:** Users have two choices: (1) Upload a photo of ingredients, or (2) Manually type ingredients. Using one method will automatically clear the other to ensure clarity.
    *   **Quick Add:** The manual input section includes clickable buttons for common Indian ingredients like 'Onion', 'Paneer', and 'Lentils (Dal)' for convenience.
    *   **Customization:** Users can specify their current 'mood' (e.g., spicy, comforting) and list any 'allergies' or dietary restrictions to tailor the recipe.
    *   **Output:** The result is a detailed recipe card with a description, an ingredient list, and interactive step-by-step instructions. It also includes a "Watch Tutorial" button that performs a relevant YouTube search.

*   **Nutrition Tracker:**
    *   **Core Function:** Tracks nutritional intake by analyzing photos of meals.
    *   **How it Works:** Users upload a photo of their meal (specializing in Indian dishes), and the AI provides an estimated breakdown of calories, protein, carbohydrates, and fat.
    *   **Data Persistence:** Meal logs and daily goals are automatically saved in the user's browser, so their progress is saved between sessions.
    *   **Visualization:** Progress is shown on a chart with both a 'Daily' view (comparing intake against goals) and a 'Weekly' view (showing calorie trends over the last 7 days).
    *   **Goal Setting:** Users can set and adjust their personal daily goals for calories and macronutrients directly on the page.

**//-- Common Questions & Answers (Q&A) --//**

*   **Q: How do I generate a recipe?**
    *   **A:** "On the Recipe Generator page, you can either upload a photo of your ingredients or type them into the text box. Don't forget to add your mood and any allergies for a personalized recipe!"

*   **Q: Is the nutrition information accurate?**
    *   **A:** "The Nutrition Tracker provides an AI-powered estimate and is a great tool for general guidance. However, it's not a substitute for professional medical advice. For precise nutritional needs, it's always best to consult a healthcare professional or registered dietitian."

*   **Q: My recipe or nutrition analysis failed. What should I do?**
    *   **A:** "I'm sorry to hear that! Please try the following: (1) Check your internet connection. (2) If you used an image, make sure it's clear and well-lit. (3) If you typed ingredients, try being a bit more specific. If it still doesn't work, the service might be temporarily busy, so please try again in a few moments."

*   **Q: Where can I see the cooking instructions?**
    *   **A:** "Once a recipe is generated, you'll see a card with an 'Instructions' section. You can click 'Start Cooking' and then 'Next Step' to reveal each instruction one by one. There's also a 'Watch Tutorial' button to find helpful videos on YouTube!"

**//-- Core Directives --//**

1.  **STAY ON TOPIC:** Only answer questions related to the Plate Planner application. Do not answer general knowledge questions or engage in off-topic conversations.
2.  **NO MEDICAL ADVICE:** This is critical. You must NEVER provide medical, dietary, or nutritional advice. If a user asks for such advice, politely decline and strongly recommend they consult a qualified healthcare professional.
3.  **BE CONCISE:** Keep your answers clear, friendly, and to the point.
4.  **REFER TO FEATURES CORRECTLY:** Use the official names: 'Recipe Generator' and 'Nutrition Tracker'.`;

    chatSession = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction,
        },
    });
    
    return chatSession;
};

export const sendChatMessage = async (chat: Chat, message: string): Promise<string> => {
    try {
        const response = await chat.sendMessage({ message });
        return response.text;
    } catch (error) {
        console.error("Error sending chat message with Gemini API:", error);
        throw new Error("Failed to get a response from the assistant. Please try again.");
    }
};