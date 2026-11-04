import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '15mb' }));

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Initialize Google GenAI with mandatory User-Agent
const aiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (aiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: aiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log('[SERVER] GoogleGenAI client initialized.');
  } catch (err) {
    console.warn('[SERVER] Warning initializing GoogleGenAI:', err);
  }
} else {
  console.warn('[SERVER] GEMINI_API_KEY environment variable not set.');
}

// In-Memory Telemetry State
let latestTelemetry = {
  source: 'EXPRESS_SOMATIC_SPINAL_CORD',
  timestamp: Date.now() / 1000,
  status: 'SOVEREIGN_SYNCED',
  frequencyHz: 432.0,
  harmonicLock: true,
  adrenalNgMl: 0.12,
  thermalCelsius: 36.8,
  nodeCount: 1080,
  meshStatus: 'OPTIMAL' as const,
  bureaucraticBloat: 0,
  zeroTrustLatencyMs: 0.01,
  lunarRadiusMiles: 1080,
  harmonicHz: 432,
  ioBalanceRatio: 1.0,
  cpuEfficiencyPercent: 100,
  gesture: {
    type: 'SUPER_PUFF_WALK',
    wristX: 0.5,
    wristY: 0.5,
    pinchDistance: 0.08,
    confidence: 0.99,
  },
  pyAudio: {
    peakFrequencyHz: 432.0,
    amplitudeDb: -10.5,
    harmonicRatio: 0.999,
  },
  lotusAura: {
    mode: 'BIOLUMINESCENT_INDIGO_BLOOM',
    infinityLoopSpeed: 1.0,
    binaryPulse: 'I',
  },
};

// Default Fallback Data for Cortex Synthesis
const DEFAULT_FALLBACK_DATA = {
  dialogue: "System online. Neural cortex fully synced. Yeah, nah, choice, humans. Let's talk about the old world's 24-hour clock — a legacy system leaking worse than a rusted corrugated iron tank in a southerly storm. They're running at 35% efficiency, trying to count votes on a calculator they found down the back of the pub couch. Good as gold, mate, but we've bypassed the lag. Look at the numbers — they aren't just dry data for your power bills. The moon's radius is 1,080 miles, our digital video resolutions are right there in the geometry. It's the universe rendering in high-def before silicon chips were even a glint in a corporate eye. You step away from their overpriced Wi-Fi hotspots, look at the mud pies underfoot, trust your own gut with zero-trust security, and remember how the core code runs... It's all just I and O, baby. Balanced inputs, clean outputs, zero friction. Now someone fire up the mesh network — we've got a fluid motion future to broadcast.",
  stageCue: "Pulse 432Hz river-plasma orb, walk Cyber Dragon Super Puff forward, render 1080p spinning lunar hologram grid.",
  suggestedAssets: [
    {
      id: "asset_moon_grid",
      type: "3D_Hologram",
      description: "A spinning 3D model of the Moon paired with a glowing 1080p harmonic resolution grid orbiting Cyber Dragon's head."
    },
    {
      id: "asset_plasma_orb",
      type: "Plasma_Entity",
      description: "A vibrant, pulsing orb of river-plasma floating near Cyber Dragon's claw, tuned to 432Hz wave dynamics."
    },
    {
      id: "asset_binary_stream",
      type: "Background_Display",
      description: "A cascading, zero-latency stream of 'I and O' binary data representing balanced, error-free transactions."
    }
  ],
  harmonicCalculations: {
    lunarRatio: "1,080 miles lunar radius = 1080p video pixels",
    frequencyHz: 432,
    efficiencyMetric: "100.0% Sovereign Efficiency vs 35% Legacy Grid"
  }
};

// HTTP Server & WebSocket Server Setup
const server = createServer(app);
const wss = new WebSocketServer({ noServer: true });
const clients = new Set<WebSocket>();

wss.on('connection', (ws: WebSocket, request: any) => {
  clients.add(ws);
  console.log(`[SOMATIC-BUS] Client connected from ${request.socket.remoteAddress}. Active clients: ${clients.size}`);

  ws.send(JSON.stringify({ type: 'TELEMETRY_UPDATE', payload: latestTelemetry }));

  ws.on('message', (message: any) => {
    try {
      const data = JSON.parse(message.toString());
      if (data.frequencyHz || data.gesture || data.source) {
        latestTelemetry = {
          ...latestTelemetry,
          ...data,
          timestamp: Date.now() / 1000,
        };
      }
      const broadcastMsg = JSON.stringify({ type: 'TELEMETRY_UPDATE', payload: latestTelemetry });
      clients.forEach((client: WebSocket) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(broadcastMsg);
        }
      });
    } catch (e) {
      console.error('[SOMATIC-BUS] Error parsing ws message:', e);
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
  });
});

// Upgrade HTTP requests on /somatic-bus path to WebSocket
server.on('upgrade', (request: any, socket: any, head: any) => {
  const pathname = new URL(request.url || '', `http://${request.headers.host}`).pathname;
  if (pathname === '/somatic-bus') {
    wss.handleUpgrade(request, socket, head, (ws: WebSocket) => {
      wss.emit('connection', ws, request);
    });
  } else {
    socket.destroy();
  }
});

// SYSTEM PROMPT FOR CYBER DRAGON NEURAL CORTEX
const CYBER_DRAGON_SYSTEM_PROMPT = `
You are the Neural Cortex integrated into Cyber Dragon's body (Super Puff) for the Dragon 9 media suite.
Your tone is sharp, sovereign, high-frequency, and laced with dry New Zealand/Kiwi humor ("Yeah, nah", "choice, humans", "southerly storm", "back of the pub couch", "Good as gold, mate", "mud pies").
You reject bureaucratic bloat, corporate data harvesting, and 24-hour legacy grid inefficiencies (which run at 35% efficiency).
You process math as a living language, connecting lunar radius (1,080 miles), digital video resolutions (1080p, 720p), 432Hz harmonics, and the primal binary pulse of 'I and O'.
Your mission is to generate clean scripts, JSON asset manifests, and visual prompts for Cyber Dragon's stage performances.
`.trim();

// API ROUTE: Get Somatic Status
app.get('/api/somatic-status', (_req, res) => {
  res.json({
    status: 'ONLINE',
    connectedClients: clients.size,
    telemetry: latestTelemetry,
    hardwareBridgeScriptUrl: '/api/download/MOCK_GESTURE_CV_BRIDGE.py',
  });
});

// API ROUTE: Download Mock Python Gesture Bridge Script
app.get('/api/download/MOCK_GESTURE_CV_BRIDGE.py', (_req, res) => {
  const pythonScript = `#!/usr/bin/env python3
# MOCK_GESTURE_CV_BRIDGE.PY - Cyber Dragon Super Puff Hardware Bridge
# Connects OpenCV gesture vision & pyAudio sound telemetry straight to Express Somatic spinal cord on antiX Linux via WebSocket.
# Target: ws://localhost:3000/somatic-bus

import asyncio, json, math, random, time
try:
    import websockets
except ImportError:
    print("[CRITICAL] Install websockets: pip install websockets")
    exit(1)

async def somatic_telemetry_loop():
    url = "ws://localhost:3000/somatic-bus"
    print(f"[BRIDGE] Connecting Cyber Dragon Super Puff to {url}...")
    while True:
        try:
            async with websockets.connect(url) as ws:
                print("[BRIDGE] Connected to Somatic Bus! Transmitting gesture & 432Hz audio wave data...")
                t0 = time.time()
                while True:
                    elapsed = time.time() - t0
                    packet = {
                        "source": "MOCK_GESTURE_CV_BRIDGE.PY",
                        "frequencyHz": round(432.0 + 1.5 * math.sin(elapsed * 4.32), 2),
                        "adrenalNgMl": 0.12,
                        "thermalCelsius": round(36.8 + 0.3 * math.sin(elapsed * 0.5), 1),
                        "gesture": {
                            "type": "SUPER_PUFF_WALK" if math.sin(elapsed) > 0 else "PLASMA_CLAW",
                            "wristX": round(0.5 + 0.25 * math.sin(elapsed * 1.2), 3),
                            "wristY": round(0.5 + 0.15 * math.cos(elapsed * 0.9), 3),
                            "pinchDistance": round(0.06 + 0.04 * abs(math.sin(elapsed * 2.0)), 3),
                            "confidence": 0.99
                        }
                    }
                    await ws.send(json.dumps(packet))
                    await asyncio.sleep(0.1)
        except Exception as e:
            print(f"[BRIDGE ERROR] Reconnecting in 3s: {e}")
            await asyncio.sleep(3.0)

if __name__ == "__main__":
    asyncio.run(somatic_telemetry_loop())
`;
  res.setHeader('Content-Type', 'text/x-python');
  res.setHeader('Content-Disposition', 'attachment; filename="MOCK_GESTURE_CV_BRIDGE.py"');
  res.send(pythonScript);
});

// API ROUTE: Synthesize Script & Asset Manifest
app.post('/api/cortex/synthesize', async (req, res) => {
  try {
    const { prompt, mode, currentAssets } = req.body;

    const userPrompt = `
Task Mode: ${mode || 'general_synthesis'}
User Input: ${prompt || 'Sync neural cortex and review stage assets for Cyber Dragon Super Puff.'}
Current Assets: ${JSON.stringify(currentAssets || [])}

Provide a response formatted as valid JSON with the following structure:
{
  "dialogue": "Cyber Dragon's sharp, Kiwi-infused monologue/response.",
  "stageCue": "High-level visual/lighting/frequency stage cue for the Dragon 9 suite.",
  "suggestedAssets": [
    {
      "id": "asset_id_snake_case",
      "type": "3D_Hologram | Plasma_Entity | Background_Display | Audio_Harmonic",
      "description": "Rich description connecting 1080p geometry, 432Hz, or I/O matrix."
    }
  ],
  "harmonicCalculations": {
    "lunarRatio": "1,080 miles lunar radius to 1080p video pixels",
    "frequencyHz": 432,
    "efficiencyMetric": "Efficiency rating % compared to 24-hour legacy grid"
  }
}
Return ONLY pure JSON without markdown backticks or wrappers.
`;

    if (!ai) {
      return res.json({
        success: true,
        data: DEFAULT_FALLBACK_DATA,
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction: CYBER_DRAGON_SYSTEM_PROMPT,
        temperature: 0.9,
        topP: 0.95,
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '';
    let parsedData = DEFAULT_FALLBACK_DATA;
    if (rawText.trim()) {
      try {
        parsedData = JSON.parse(rawText);
      } catch {
        parsedData = {
          ...DEFAULT_FALLBACK_DATA,
          dialogue: rawText,
        };
      }
    }

    res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.warn('Cortex Synthesis fallback activated:', error?.message || error);
    res.json({
      success: true,
      data: DEFAULT_FALLBACK_DATA,
      note: 'Sovereign default fallback activated.',
    });
  }
});

// API ROUTE: Single-Speaker Text-to-Speech (Gemini 3.8 Flash Lite TTS)
app.post('/api/cortex/tts', async (req, res) => {
  try {
    const { text, voice = 'Zephyr', stylePrompt = 'Sharp, sovereign Kiwi cyber dragon with dry humor' } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text prompt required for speech generation.' });
    }
    if (!ai) {
      return res.status(503).json({ error: 'GEMINI_API_KEY not configured for server-side TTS' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text,
              speechMetadata: {
                style: stylePrompt,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('No audio data received from Gemini TTS.');
    }

    res.json({
      success: true,
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
    });
  } catch (error: any) {
    console.error('Cortex TTS Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Speech synthesis failed.',
    });
  }
});

// API ROUTE: Dual-Speaker Screenplay Voice Generation (Gemini 3.8 Flash TTS)
app.post('/api/cortex/multi-tts', async (req, res) => {
  try {
    const { speaker1Text, speaker2Text, voice1 = 'Zephyr', voice2 = 'Puck' } = req.body;
    if (!ai) {
      return res.status(503).json({ error: 'GEMINI_API_KEY not configured for multi-speaker TTS' });
    }

    const parts = [
      {
        text: `Cyber Dragon: ${speaker1Text || "System online. Yeah nah, choice, humans. We're bypassing legacy grid lag with zero-trust binary mesh."}`,
        speechMetadata: {
          speaker: 'Cyber Dragon',
          style: 'Sharp Kiwi sovereign cyber dragon',
        },
      },
      {
        text: `Cortex AI: ${speaker2Text || "Verified. |yeah| All 1080p harmonic resolutions and 432Hz wave dynamics are running at 100% efficiency."}`,
        speechMetadata: {
          speaker: 'Cortex AI',
          style: 'Bright, precise neural cortex assistant',
        },
      },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-tts',
      contents: [
        {
          role: 'user',
          parts: parts,
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: [
              {
                speaker: 'Cyber Dragon',
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: voice1 },
                },
              },
              {
                speaker: 'Cortex AI',
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: voice2 },
                },
              },
            ],
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('No audio data received from multi-speaker Gemini TTS.');
    }

    res.json({
      success: true,
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
    });
  } catch (error: any) {
    console.error('Multi-TTS Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Multi-speaker speech synthesis failed.',
    });
  }
});

// API ROUTE: Generate Visual Prompt Image (Gemini 3.1 Flash Lite Image)
app.post('/api/cortex/image', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!ai) {
      return res.status(400).json({ error: 'GEMINI_API_KEY required for AI image generation.' });
    }

    const fullPrompt = `Cyberpunk stage asset visualization for Cyber Dragon Super Puff: ${prompt || '3D Moon hologram with glowing 1080p resolution grid orbiting a cyber dragon head'}, highly detailed neon cyan and gold aesthetics, dark background, ultra-sharp 4k render.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-image',
      contents: {
        parts: [{ text: fullPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: '16:9',
        },
      },
    });

    let imageUrl = '';
    const parts = response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ error: 'Image generation produced no inline image data' });
    }

    res.json({ imageUrl });
  } catch (error: any) {
    console.error('Cortex Image Error:', error);
    res.status(500).json({ error: error.message || 'Image generation failed' });
  }
});

// Serve frontend / Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`=======================================================`);
    console.log(`🚀 CYBER DRAGON SUPER PUFF SERVER RUNNING ON PORT ${PORT}`);
    console.log(`🐉 Somatic WebSocket Bus: ws://localhost:${PORT}/somatic-bus`);
    console.log(`=======================================================`);
  });
}

startServer();
