import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/ai-writing-coach', async (req, res) => {
  try {
    const { type = 'coach', text = '', option = '', audience = 'general', image } = req.body;

    let systemInstruction = '';
    let userMessage = '';
    let visionContents = null;

    if (type === 'coach') {
      systemInstruction = `You are an expert writing coach. Give clear, specific, actionable feedback. Be encouraging but direct. Use plain text only — no markdown symbols like **, ##, or bullet dashes. Organize your response into: 1) a brief overall assessment (2 sentences), 2) 2-3 specific strengths, 3) 2-3 concrete improvement suggestions with examples where possible.`;
      userMessage = `Please review this writing with focus on: ${option}. Target audience: ${audience}.\n\nText:\n${text}`;
    } else if (type === 'rewrite') {
      const styleMap = {
        concise: 'more concise — cut unnecessary words while preserving all meaning',
        formal: 'more formal and professional',
        casual: 'more casual and conversational',
        persuasive: 'more persuasive and compelling',
        simple: 'simpler language — shorter sentences, everyday words',
        vivid: 'more vivid and engaging — stronger verbs, specific details',
        email: 'a clean professional email with a subject line',
        academic: 'academic style with precise language'
      };
      systemInstruction = `You are an expert editor. Rewrite the provided text exactly as requested. Return ONLY the rewritten text — no preamble, labels, explanations, or commentary.`;
      userMessage = `Rewrite this to be ${styleMap[option] || option}:\n\n${text}`;
    } else if (type === 'prompts') {
      const typeMap = {
        prompts: '5 distinct writing angles or prompts',
        outline: 'a structured outline with sections and key points (numbered clearly)',
        hooks: '5 compelling opening hooks or first sentences',
        ctas: '5 calls to action',
        subject: '8 subject lines or title options (vary the style)'
      };
      systemInstruction = `You are a creative writing strategist. Generate practical, ready-to-use suggestions. Return ONLY a numbered list (1. 2. 3. etc.) — one item per line. No preamble or commentary.`;
      userMessage = `Generate ${typeMap[option] || option} for: ${text}`;
    } else if (type === 'describe-image') {
      systemInstruction = `You are an expert image analyst. Describe the image in detail, focusing on main elements, text, and overall context. Return ONLY the description.`;
      const mimeType = image.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/)[1];
      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
      
      visionContents = [
        { text: "Describe this image in detail." },
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        }
      ];
    }

    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: visionContents || userMessage,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
        maxOutputTokens: 1024,
      }
    });

    res.json({ result: response.text });
  } catch (error) {
    console.error('Error calling Gemini:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze text' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
