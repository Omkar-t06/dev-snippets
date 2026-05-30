import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export interface AIExplanationResult {
    explanation: string;
    summary: string;
    suggestions: string;
}

const SECURE_KEY_API_KEY = 'DEVVAULT_AI_API_KEY';
const STORAGE_KEY_PROVIDER = 'DEVVAULT_AI_PROVIDER';

export const aiService = {
    async getApiKey(): Promise<string | null> {
        try {
            return await SecureStore.getItemAsync(SECURE_KEY_API_KEY);
        } catch (e) {
            console.error('SecureStore error getting API key:', e);
            return null;
        }
    },

    async setApiKey(key: string): Promise<void> {
        try {
            if (!key || key.trim() === '') {
                await SecureStore.deleteItemAsync(SECURE_KEY_API_KEY);
            } else {
                await SecureStore.setItemAsync(SECURE_KEY_API_KEY, key.trim());
            }
        } catch (e) {
            console.error('SecureStore error setting API key:', e);
            throw e;
        }
    },

    async getProvider(): Promise<string> {
        try {
            const provider = await AsyncStorage.getItem(STORAGE_KEY_PROVIDER);
            return provider || 'Google Gemini';
        } catch (e) {
            return 'Google Gemini';
        }
    },

    async setProvider(provider: string): Promise<void> {
        try {
            await AsyncStorage.setItem(STORAGE_KEY_PROVIDER, provider);
        } catch (e) {
            console.error('AsyncStorage error setting provider:', e);
        }
    },

    async generateExplanation(code: string, language: string): Promise<AIExplanationResult> {
        const apiKey = await this.getApiKey();
        const provider = await this.getProvider();

        if (!apiKey) {
            // Force fallback if no API key is stored
            return this.generateOfflineFallback(code, language);
        }

        try {
            if (provider === 'Google Gemini') {
                return await this.callGeminiAPI(apiKey, code, language);
            } else {
                return await this.callOpenAIAPI(apiKey, code, language);
            }
        } catch (error) {
            console.warn('AI API Call failed, falling back to local analyzer:', error);
            // Fallback gracefully on API errors
            return this.generateOfflineFallback(code, language);
        }
    },

    async callGeminiAPI(apiKey: string, code: string, language: string): Promise<AIExplanationResult> {
        const prompt = this.buildPrompt(code, language);
        // Gemini 1.5 Flash endpoint
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            {
                                text: prompt,
                            },
                        ],
                    },
                ],
                generationConfig: {
                    responseMimeType: 'application/json',
                },
            }),
        });

        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`Gemini API error: ${response.status} - ${errBody}`);
        }

        const data = await response.json();
        const rawJsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawJsonText) {
            throw new Error('No content returned from Gemini API');
        }

        return this.parseAIResponse(rawJsonText);
    },

    async callOpenAIAPI(apiKey: string, code: string, language: string): Promise<AIExplanationResult> {
        const prompt = this.buildPrompt(code, language);
        const url = 'https://api.openai.com/v1/chat/completions';

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                response_format: { type: 'json_object' },
                messages: [
                    {
                        role: 'system',
                        content: 'You are a helpful software engineering assistant that outputs JSON.',
                    },
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
            }),
        });

        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`OpenAI API error: ${response.status} - ${errBody}`);
        }

        const data = await response.json();
        const rawJsonText = data?.choices?.[0]?.message?.content;
        if (!rawJsonText) {
            throw new Error('No content returned from OpenAI API');
        }

        return this.parseAIResponse(rawJsonText);
    },

    buildPrompt(code: string, language: string): string {
        return `You are a developer-focused assistant. Analyze the following code snippet written in "${language}".
You MUST return a JSON object with exactly these three keys:
1. "explanation": A detailed, markdown-formatted technical breakdown of the code's behavior, operations, state flow, and structures. Use bullet points and high-quality programming terminology.
2. "summary": A brief, markdown-formatted high-level summary of the code's primary purpose and use cases (2-3 sentences).
3. "suggestions": A markdown-formatted list of 3-4 professional recommendations, performance optimizations, bug fixes, or refactoring ideas.

Snippet Code:
\`\`\`${language.toLowerCase()}
${code}
\`\`\`

Return ONLY the raw JSON object conforming to this schema:
{
  "explanation": "string",
  "summary": "string",
  "suggestions": "string"
}`;
    },

    parseAIResponse(text: string): AIExplanationResult {
        try {
            // Find JSON content inside markdown code block if present
            let cleanText = text.trim();
            if (cleanText.startsWith('```json')) {
                cleanText = cleanText.substring(7, cleanText.length - 3).trim();
            } else if (cleanText.startsWith('```')) {
                cleanText = cleanText.substring(3, cleanText.length - 3).trim();
            }

            const parsed = JSON.parse(cleanText);
            if (parsed.explanation && parsed.summary && parsed.suggestions) {
                return {
                    explanation: parsed.explanation,
                    summary: parsed.summary,
                    suggestions: parsed.suggestions,
                };
            }
        } catch (e) {
            console.error('Failed to parse AI response JSON, parsing text content directly:', e);
        }

        // Return a backup parse if JSON extraction fails
        return {
            explanation: `### Code Analysis\n\nFailed to parse complete structured JSON from AI provider. Raw response received:\n\n${text}`,
            summary: `Code snippet in analysis mode. Review detailed logs above.`,
            suggestions: `* Verify API key configuration\n* Check internet connectivity\n* Re-run request with a standard snippet.`,
        };
    },

    generateOfflineFallback(code: string, language: string): AIExplanationResult {
        const langLower = language.toLowerCase();
        let explanation = `### Offline Code Analysis (Local Engine)\n\nThis code is written in **${language}** and is being analyzed locally on your device.\n\n`;
        let summary = `Local analysis of a **${language}** script. `;
        let suggestions = `### Local Suggestions\n\n`;

        // Smart offline heuristic parsing
        if (langLower.includes('react') || langLower.includes('typescript') || langLower.includes('javascript')) {
            summary += `It implements front-end structure and modern JS primitives.`;

            explanation += `* **Environment**: JavaScript/TypeScript runtime. Supports ES6 modules and modern web/mobile components.\n`;

            if (code.includes('useState')) {
                explanation += `* **State Management**: Uses the \`useState\` Hook to declare component reactive states and mutator triggers.\n`;
            }
            if (code.includes('useEffect')) {
                explanation += `* **Lifecycle Effects**: Integrates the \`useEffect\` Hook to bind side-effects, subscribe listeners, or load assets asynchronously when dependencies alter.\n`;
            }
            if (code.includes('fetch') || code.includes('axios')) {
                explanation += `* **Network Client**: Incorporates remote HTTP communication protocols to retrieve or update data from REST APIs.\n`;
            }
            if (code.includes('async') || code.includes('Promise')) {
                explanation += `* **Asynchronous Flow**: Uses async/await or Promise chains for non-blocking I/O operations.\n`;
            }

            suggestions += `* **Strict Typing**: Make sure all component props and state generics are strictly declared.\n`;
            suggestions += `* **Dependency Arrays**: Carefully verify dependency parameters in React Hooks to bypass infinite loop runs.\n`;
            suggestions += `* **Error Handling**: Add try-catch wrappers around asynchronous network blocks to handle offline situations gracefully.\n`;
        } else if (langLower.includes('sql')) {
            summary += `It outlines a relational database configuration.`;

            explanation += `* **Database Engine**: Relational schema defined in SQLite/PostgreSQL syntax.\n`;
            if (code.toUpperCase().includes('CREATE TABLE')) {
                explanation += `* **Data Definition**: Employs \`CREATE TABLE\` statement to establish local persistent fields, indexes, and primary/foreign relationships.\n`;
            }
            if (code.toUpperCase().includes('INSERT')) {
                explanation += `* **Data Mutation**: Populates records or seeds databases with \`INSERT\` operations.\n`;
            }
            if (code.toUpperCase().includes('SELECT')) {
                explanation += `* **Data Retrieval**: Performs declarative data fetching with filtered search constraints (\`WHERE\`, \`ORDER BY\`).\n`;
            }

            suggestions += `* **Indexes**: Attach indexes on columns heavily queried within \`WHERE\` statements to accelerate retrieval speed.\n`;
            suggestions += `* **Prepared Statements**: Use parameterized bindings (e.g. \`?\`) rather than direct template literal concatenations to avoid injection risks.\n`;
            suggestions += `* **Cascade Rules**: Configure \`ON DELETE CASCADE\` on foreign references to preserve relational sanity on deletion.\n`;
        } else if (langLower.includes('python')) {
            summary += `It contains a Python script implementing backend logic or standard utilities.`;

            explanation += `* **Environment**: Python 3.x execution layout. Focuses on scripting speed, readability, and procedural or OOP flows.\n`;
            if (code.includes('def ')) {
                explanation += `* **Functional Primitives**: Declares reusable modular functions to parse datasets or encapsulate operations.\n`;
            }
            if (code.includes('@')) {
                explanation += `* **Metaprogramming**: Uses decorators to wrap subroutines (logging, timing, auth) without altering base routines.\n`;
            }

            suggestions += `* **Type Hinting**: Enrich inputs with type comments (\`args: str\`) to maximize code editor IDE completions.\n`;
            suggestions += `* **PEP 8 Linting**: Align parameter names and spacing layout with Python standards.\n`;
            suggestions += `* **Docstrings**: Add triple-quoted descriptions explaining input/output variables inside methods.\n`;
        } else {
            summary += `It represents a standard developer code module.`;
            explanation += `* **Environment**: Universal developer layout.\n* **Analysis**: Assesses structures and syntax variables to catalog operational behaviors.\n`;

            suggestions += `* **Code Splitting**: Factor massive code routines into tiny helper methods.\n`;
            suggestions += `* **Unit Testing**: Create test suites targeting all branches of logical flow.\n`;
            suggestions += `* **Config Externalization**: Move secret constants or host links out of source code into config files.\n`;
        }

        return {
            explanation,
            summary,
            suggestions,
        };
    },
};
