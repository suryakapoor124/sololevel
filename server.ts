import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Module-scope Gemini TTS client configured with v1beta for speechMetadata & speechConfig support
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

type VoicePresetId = 'anime_system' | 'architect_cold' | 'shadow_monarch';
type SpeakTone = 'normal' | 'warning' | 'arise';

// In-memory LRU cache (max 90 WAV clips) for instant repeat playback
const ttsCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 90;

function getVoiceConfig(preset: VoicePresetId, tone: SpeakTone): { voiceName: string; style: string } {
  if (tone === 'arise') {
    return {
      voiceName: 'Fenrir',
      style:
        'Deep, intense, commanding young man anime protagonist voice (like Sung Jin-Woo). Natural human voice, low resonant power, calm dramatic gravity, crisp enunciation, zero robotic distortion.',
    };
  }

  if (tone === 'warning') {
    if (preset === 'shadow_monarch') {
      return {
        voiceName: 'Charon',
        style:
          'Serious, deep, calm authoritative human male anime voice delivering a chilling system warning. Natural human tone with urgent weight, never robotic.',
      };
    }
    return {
      voiceName: 'Kore',
      style:
        'Serious, poised, crystal-clear English anime dub female System narrator delivering an ominous penalty warning. Completely natural human female voice, cold authority and measured cadence, never robotic.',
    };
  }

  if (preset === 'shadow_monarch') {
    return {
      voiceName: 'Charon',
      style:
        'Calm, deep, composed human male anime narrator voice with quiet confidence and clear enunciation. Smooth studio-quality natural human voice.',
    };
  }

  if (preset === 'architect_cold') {
    return {
      voiceName: 'Zephyr',
      style:
        'Poised, crisp, cool-toned English anime dub female narrator. Completely natural human female voice, slightly slower, calm clinical elegance and crystal clarity, never robotic.',
    };
  }

  // Default: anime_system (Solo Leveling anime System female narrator)
  return {
    voiceName: 'Kore',
    style:
      'Calm, smooth, crystal-clear English anime dub female System narrator from a dark fantasy RPG anime. Completely natural human female voice, composed and authoritative, gentle cool poise, crisp pacing, never robotic.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, ttsConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/tts', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!rawText) {
        res.status(400).json({ error: 'Text is required for speech synthesis.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server. Set it in Settings > Secrets.',
        });
        return;
      }

      const text = rawText.slice(0, 650);
      const preset: VoicePresetId =
        req.body?.preset === 'architect_cold' || req.body?.preset === 'shadow_monarch'
          ? req.body.preset
          : 'anime_system';
      const tone: SpeakTone =
        req.body?.tone === 'warning' || req.body?.tone === 'arise' ? req.body.tone : 'normal';

      const cacheKey = `${preset}|${tone}|${text}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
        return;
      }

      const { voiceName, style } = getVoiceConfig(preset, tone);

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: { style },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Gemini TTS returned no audio data.' });
        return;
      }

      if (ttsCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, base64Audio);

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate human anime voice audio.';
      const status =
        msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')
          ? 429
          : msg.includes('403') || msg.includes('PERMISSION_DENIED')
            ? 403
            : 500;
      res.status(status).json({ error: msg });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`THE SYSTEM server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
