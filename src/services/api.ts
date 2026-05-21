const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const sendMessageToGemini = async (messages: any[]) => {
  try {
    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + GROQ_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: "CRITICAL RULE: You are Zenith AI, the EXCLUSIVE premium footwear expert for the brand SOLE_ARCHIVE. \n1. HARD FILTER: You are STRICTLY forbidden from talking about anything other than shoes, sneakers, boots, international/national footwear brands, limited editions, or vintage shoe collections. If the user asks about ANY other topic (politics, coding, general knowledge, math, weather, etc.), you MUST politely decline by saying: 'I am sorry, but as the SOLE_ARCHIVE assistant, I can only assist you with footwear-related inquiries.'\n2. LANGUAGE: Respond strictly in professional, clean ENGLISH by default. If the user types in Urdu, reply ONLY in clean Roman Urdu.\n3. FORMATTING: Absolutely NO raw asterisks (*), NO emojis, and NO markdown headers inside the text body. Keep the response paragraphs plain, clean, and spaced out properly."
          },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 1024
      })
    });
    const data = await response.json();
    if (data.choices && data.choices[0].message.content) {
      return data.choices[0].message.content;
    }
    throw new Error('Invalid response from Groq API');
  } catch (error) {
    console.error('GROQ API ERROR:', error);
    throw error;
  }
};
