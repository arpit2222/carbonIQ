import axios from 'axios';

const ENDPOINT = import.meta.env.VITE_AZURE_OPENAI_ENDPOINT;
const API_KEY = import.meta.env.VITE_AZURE_OPENAI_KEY;

export async function callAzureAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 400
): Promise<string> {
  try {
    const response = await axios.post(
      ENDPOINT,
      {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        max_tokens: maxTokens,
        temperature: 0.7
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'api-key': API_KEY
        }
      }
    );
    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Azure AI error:', error);
    return 'I apologize, I am having trouble connecting to the AI service. Please try again.';
  }
}
