import 'dotenv/config';
import express from 'express';
import type {Request, Response} from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY belum tersedia di server. Silakan periksa panel Settings > Secrets.',
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiError(err: unknown): {status: number; message: string} {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('permission_denied') ||
    lower.includes('403') ||
    lower.includes('gemini_api_key belum tersedia')
  ) {
    return {
      status: 403,
      message:
        'API Key Gemini di server tidak valid atau belum dikonfigurasi. Periksa Settings > Secrets.',
    };
  }

  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message:
        'Kuota sementara Gemini API tercapai (429). Silakan tunggu beberapa saat lalu coba kembali.',
    };
  }

  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: `Model Gemini tidak ditemukan atau tidak didukung (${rawMessage}).`,
    };
  }

  return {
    status: 500,
    message: `Gagal memproses permintaan Gemini AI: ${rawMessage}`,
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({limit: '2mb'}));

  app.post('/api/gemini/test', async (req: Request, res: Response) => {
    try {
      const requestedModel =
        typeof req.body?.model === 'string' && req.body.model.trim()
          ? req.body.model.trim()
          : DEFAULT_GEMINI_MODEL;

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: requestedModel,
        contents: 'Balas tepat satu kata: TERHUBUNG',
      });

      const text = response.text?.trim() || '';
      if (!text) {
        res.status(502).json({
          ok: false,
          error: 'Respons dari Gemini API kosong.',
        });
        return;
      }

      res.json({ok: true, text});
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ok: false, error: mapped.message});
    }
  });

  app.post('/api/gemini/generate', async (req: Request, res: Response) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt : '';
      const expectJson = Boolean(req.body?.expectJson);
      const requestedModel =
        typeof req.body?.model === 'string' && req.body.model.trim()
          ? req.body.model.trim()
          : DEFAULT_GEMINI_MODEL;

      if (!prompt.trim()) {
        res.status(400).json({error: 'Prompt tidak boleh kosong.'});
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: requestedModel,
        contents: prompt,
        config: expectJson
          ? {
              responseMimeType: 'application/json',
            }
          : undefined,
      });

      const text = response.text;
      if (!text) {
        res.status(502).json({error: 'Respons dari Gemini API kosong. Silakan coba ulangi.'});
        return;
      }

      res.json({text});
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({error: mapped.message});
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ModulKilat AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
