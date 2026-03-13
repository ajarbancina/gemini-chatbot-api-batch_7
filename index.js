import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3001;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
        try {
            if (!Array.isArray(conversation)) throw new Error('Messages must be an array !');

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{text}]      
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config :    {
                temperature: 1.3,
                //systemInstruction: "Jawab dengan singkat dan jelas. Gunakan bahasa Indonesia. Jika kamu tidak tahu jawabannya, katakan saja kamu tidak tahu."
                systemInstruction: "Sebagai travel assistant yang ramah buatlah itinerary perjalanan yang terjangkau sesuai info berangkat dan pulang, infokan semua tips yang diperlukan selama disana, juga salam khas dalam bahasa daerah tersebut"
            }
        });
        res.status(200).json({ result: response.text });
    }
    catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
});