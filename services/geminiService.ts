import { GoogleGenAI, SchemaType, Type } from "@google/genai";
import { GLEntry, Product, SalesOrder } from "../types";

const API_KEY = process.env.API_KEY || ''; // In a real app, ensure this is handled securely

const ai = new GoogleGenAI({ apiKey: API_KEY });

// 1. Financial Insight Generator
export const generateFinancialReport = async (glEntries: GLEntry[]): Promise<string> => {
  if (!API_KEY) return "API Key missing. Please configure.";

  // Summarize data to avoid token limits
  const summary = glEntries.slice(0, 50).map(e => 
    `${e.date}: ${e.description} - Dr ${e.debit} / Cr ${e.credit} (${e.account})`
  ).join('\n');

  const prompt = `
    Role: You are the CFO of a high-end Electronics Retail Chain.
    Task: Analyze the following General Ledger snippets and provide a strategic narrative for the CEO.
    Focus:
    1. Cash flow trends.
    2. Revenue efficiency.
    3. Operational anomalies.
    
    Data:
    ${summary}

    Output format: HTML formatted string (using simple tags like <h3>, <p>, <ul>, <li>) suitable for a dashboard widget. Keep it concise.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Analysis failed to generate.";
  } catch (error) {
    console.error("GenAI Error:", error);
    return "Unable to generate financial report at this time.";
  }
};

// 2. Predictive Inventory Analysis
export const predictInventoryDemand = async (product: Product, salesHistory: SalesOrder[]): Promise<any> => {
  if (!API_KEY) return null;

  const productSales = salesHistory.flatMap(o => o.items)
    .filter(i => i.productId === product.id)
    .reduce((acc, curr) => acc + curr.quantity, 0);

  const prompt = `
    Context: Electronic Store ERP.
    Product: ${product.name} (${product.category})
    Current Stock: ${product.stock}
    Total Sales (Last 30 days): ${productSales}
    Cost: $${product.cost}
    Price: $${product.price}

    Task: Predict demand for next month and suggest restocking action.
    Return JSON only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                predictedDemand: { type: Type.INTEGER },
                restockRecommendation: { type: Type.INTEGER },
                reasoning: { type: Type.STRING },
                riskAssessment: { type: Type.STRING }
            }
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Forecasting Error:", error);
    return null;
  }
};

// 3. Conversational ERP Agent
export const chatWithERP = async (
    history: { role: string; parts: { text: string }[] }[],
    contextData: string
  ) => {
  if (!API_KEY) throw new Error("API Key missing");

  const systemInstruction = `
    You are 'Nexus', an advanced ERP Assistant for a luxury electronics store.
    You have access to current system data provided in the context.
    Be professional, concise, and data-driven.
    If asked about specific numbers, refer to the Context Data provided.
    Context Data:
    ${contextData}
  `;

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: systemInstruction,
    },
    history: history as any,
  });

  // We only send the last user message, the history is managed by the caller for UI, 
  // but for the SDK we reconstruct it or let the SDK manage state if we kept the chat object alive.
  // For this stateless service pattern, we'll just generate content based on the last message + system prompt context.
  // However, properly using the SDK's chat history:
  
  const lastUserMsg = history[history.length - 1].parts[0].text;
  
  const response = await chat.sendMessage({
    message: lastUserMsg
  });

  return response.text;
};
