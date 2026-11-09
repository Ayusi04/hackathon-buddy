import express from 'express';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize GoogleGenAI SDK safely
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// 1. Chat with AI Buddy / Mentor
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const { message, history = [], context = '' } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const ai = getGenAI();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Secrets.',
      });
    }

    const systemInstruction = `You are Hackathon Buddy AI, an energetic, friendly, and expert technical mentor for hackathon participants, college students, and aspiring developers. 
Your goal is to guide students from beginner concepts to building real-world projects and winning hackathons.
Key guidelines:
1. Provide practical, modern, concise advice.
2. Break down complex programming concepts into step-by-step easy explanations.
3. Offer actionable code snippets (Clean TypeScript, Python, HTML/CSS, React, Node.js).
4. Give constructive hackathon advice (pitching, MVP scope, team collaboration).
${context ? `Current User Context: ${context}` : ''}`;

    const contents = [
      ...history.map((h: any) => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text || h.parts?.[0]?.text || '' }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        systemInstruction,
      },
    });

    return res.json({ reply: response.text || 'No response generated.' });
  } catch (error: any) {
    console.error('Gemini Chat Error:', error);
    return res.status(500).json({
      error: error.message || 'Failed to communicate with AI Buddy.',
    });
  }
});

// 2. Generate Hackathon Pitch & Ideas
app.post('/api/gemini/generate-pitch', async (req, res) => {
  try {
    const { topic, targetAudience, techStack } = req.body;
    const ai = getGenAI();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Secrets.',
      });
    }

    const prompt = `Generate an impressive, structured Hackathon Pitch Outline & Project Concept based on:
- Theme/Topic: ${topic || 'AI for Social Good & Student Productivity'}
- Target Audience: ${targetAudience || 'College Students & Hackathon Judges'}
- Tech Stack: ${Array.isArray(techStack) ? techStack.join(', ') : 'React, Tailwind, Node.js, Gemini API'}

Return a structured response with:
1. Catchy Project Name & 1-Line Elevator Tagline
2. Problem Statement (The Pain Point)
3. Proposed Solution (Why it stands out)
4. Key Unique Features (3-4 bullet points)
5. 60-Second Demo Pitch Script (Word for word script for presenting to judges)
6. Hackathon Winning Tip (What will impress judges most)`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an elite Hackathon Judge & Accelerator Mentor specializing in high-impact student project pitches.',
      },
    });

    return res.json({ pitch: response.text });
  } catch (error: any) {
    console.error('Pitch Generator Error:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate pitch.' });
  }
});

// 3. Debug Code & Error Troubleshooter
app.post('/api/gemini/debug-code', async (req, res) => {
  try {
    const { code, language = 'javascript', errorDescription = '' } = req.body;
    const ai = getGenAI();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Secrets.',
      });
    }

    const prompt = `Perform a high-level code review and bug fix for the following ${language} snippet.
${errorDescription ? `Reported Error: ${errorDescription}` : ''}

Code:
\`\`\`${language}
${code}
\`\`\`

Provide response in this clear structure:
- 🔍 **Root Cause**: What went wrong in plain English.
- 💡 **The Fix**: Clear explanation of how to fix it.
- 🛠️ **Corrected Code**: Clean, well-commented complete snippet.
- 🎓 **Pro Tip**: How to avoid this common beginner mistake in the future.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    return res.json({ analysis: response.text });
  } catch (error: any) {
    console.error('Debug Code Error:', error);
    return res.status(500).json({ error: error.message || 'Failed to analyze code.' });
  }
});

// 4. Personalized Study Plan Generator
app.post('/api/gemini/study-plan', async (req, res) => {
  try {
    const { goal, level = 'Beginner', days = 7 } = req.body;
    const ai = getGenAI();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Secrets.',
      });
    }

    const prompt = `Create a ultra-practical ${days}-Day Learning Roadmap for a ${level} developer who wants to master: "${goal || 'Full-Stack Web Development & Hackathons'}".
Format it with:
- Target Goal Summary
- Daily Milestones (Day 1 to Day ${days}): Each day should include Concept to Learn, Hands-on Mini Exercise, and Expected Project Artifact.
- Final Capstone Project Idea ready for submission to a hackathon.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    return res.json({ plan: response.text });
  } catch (error: any) {
    console.error('Study Plan Error:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate plan.' });
  }
});

// 5. West Bengal Institution Event Discovery API
app.post('/api/wb-institutions/discover', async (req, res) => {
  try {
    const { institutionName = 'Jadavpur University', district = 'Kolkata', category = 'All' } = req.body;
    const ai = getGenAI();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Secrets.',
      });
    }

    const prompt = `Search and discover newly announced or upcoming technology events, hackathons, robotics competitions, workshops, and college techfests for West Bengal colleges and universities.
Filter constraints:
- Institution Name / Query: ${institutionName}
- District: ${district}
- Category: ${category}

Return a valid JSON array of 3 discovered events matching this exact TypeScript structure:
[
  {
    "id": "discovered-1",
    "title": "Event Name",
    "institutionName": "Full College or University Name",
    "institutionCategory": "Government Engineering Colleges | Private Engineering Colleges | State Universities | Private Universities | Central & National Institutions",
    "city": "City Name",
    "district": "District Name",
    "eventType": "Hackathon | Technology Workshop | Technical Event | College Fest",
    "subCategory": "AI/ML | Cloud | Robotics | Web Dev",
    "startDate": "YYYY-MM-DD",
    "registrationDeadline": "YYYY-MM-DD",
    "mode": "In-Person | Hybrid | Online",
    "fee": "Free Entry | ₹100",
    "eligibilityScope": "Open to All Colleges | Open to All Universities | Restricted to Home Campus",
    "eligibilityText": "Clear eligibility statement for West Bengal students",
    "officialRegLink": "https://official-college-portal.edu.in",
    "officialAnnouncementUrl": "https://official-college-portal.edu.in/notice",
    "sourceVerification": {
      "isVerified": true,
      "lastVerifiedDate": "2026-11-09",
      "sourceName": "Official College Portal"
    },
    "description": "2 sentence description of what students will build/learn.",
    "checklist": ["Requirement 1", "Requirement 2"],
    "prizes": "Prize pool or certificate"
  }
]
Respond ONLY with raw JSON array.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    let data = [];
    try {
      data = JSON.parse(response.text || '[]');
    } catch {
      data = [];
    }

    return res.json({ events: data });
  } catch (error: any) {
    console.error('WB Event Discovery Error:', error);
    return res.status(500).json({ error: error.message || 'Failed to discover WB events.' });
  }
});

// Setup Vite middleware in dev mode
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = await vite.transformIndexHtml(
          url,
          `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Hackathon Buddy — Learn. Build. Compete. Grow.</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  </head>
  <body class="bg-slate-950 text-slate-100 font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`
        );
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, () => {
    console.log(`🚀 Hackathon Buddy Server running on port ${PORT}`);
  });
}

startServer();
