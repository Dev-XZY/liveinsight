# LiveInsight

LiveInsight is an AI-powered video and livestream content operations workspace.

It turns a livestream replay, product launch video, course recording, recruiting session, or training video into reusable content assets: summaries, keyframes, clip suggestions, FAQ, platform-specific copy, follow-up suggestions, and an operations dashboard.

## Why

Many teams can already stream, store, transcode, and distribute video reliably. The harder operational problem starts after the stream ends:

- Which moments are worth clipping?
- Which frames can be used as thumbnails or social images?
- What questions did users care about?
- Which copy should be used for Xiaohongshu, Bilibili, WeChat, Douyin, or community posts?
- Which information should be handed to sales, customer success, or operations teams?

LiveInsight focuses on the layer above video infrastructure: video understanding, content asset generation, and operations follow-up.

## Features

- Video/audio upload with local preview
- Native browser media handling with File API, HTML5 video/audio, and Canvas
- Current-frame screenshot capture and editable keyframe labels
- Auto-generated keyframe candidates
- Manual and AI-assisted clip markers
- Browser-side audio extraction into short WAV chunks for ASR
- OpenAI-compatible audio transcription endpoint
- Transcript paste mode for existing text workflows
- Livestream integration placeholder for future RTC/CDN/live-cloud workflows
- AI analysis through an OpenAI-compatible chat completion endpoint
- Content outputs:
  - one-line value proposition
  - three-sentence summary
  - timeline recap
  - six high-value clip suggestions
  - FAQ
  - multi-platform social copy
  - operations suggestions
  - sales/customer-success follow-up ideas
  - content quality score
- Markdown export
- Mock/fallback analysis for demo stability when the LLM endpoint is unavailable

## Tech Stack

- Next.js 14 App Router
- TypeScript
- React Hooks
- Tailwind CSS
- lucide-react
- Next.js API Routes
- OpenAI-compatible LLM API
- OpenAI-compatible audio transcription API

## Project Structure

```text
app/
  api/
    analyze/route.ts      # AI content analysis endpoint
    transcribe/route.ts   # ASR transcription endpoint
  page.tsx                # main app page
components/
  AnalyzeForm.tsx         # upload, preview, screenshot, clipping, transcript UI
  ResultSection.tsx       # AI result rendering
  Dashboard.tsx           # mock operations dashboard
  CloudArchitecture.tsx   # cloud capability architecture section
lib/
  prompt.ts               # LLM prompt
  mockData.ts             # fallback data and dynamic fallback generation
  types.ts                # shared TypeScript types
  markdown.ts             # markdown export helpers
```

## Getting Started

Install dependencies:

```bash
npm install
```

Create local environment variables:

```bash
cp .env.example .env.local
```

Start the development server:

```bash
npm run dev
```

Open:

```bash
http://localhost:3000
```

## Environment Variables

```bash
LLM_API_KEY=your_api_key
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
LLM_TIMEOUT_MS=120000

ASR_API_KEY=your_asr_api_key
ASR_BASE_URL=https://api.openai.com/v1
ASR_MODEL=gpt-4o-mini-transcribe
ASR_MAX_FILE_MB=25
ASR_TIMEOUT_MS=120000
```

Notes:

- `LLM_*` config is used by `/api/analyze`.
- `ASR_*` config is used by `/api/transcribe`.
- `ASR_BASE_URL` should support an OpenAI-compatible `/audio/transcriptions` endpoint.
- The frontend extracts audio into short WAV chunks before sending them to ASR.
- If the LLM endpoint is unavailable, the app can still generate a local fallback analysis for demo stability.
- Media transcription failures are shown in the upload UI instead of silently pretending to be real ASR.

## Build

```bash
npm run build
```

## Deploy

This project can be deployed to Vercel or any platform that supports Next.js App Router.

For Vercel:

1. Push the repository to GitHub.
2. Import the repository in Vercel.
3. Set the environment variables listed above.
4. Deploy.

## Production Considerations

The current upload flow is designed for a browser-native MVP:

- The original video file is not uploaded directly to ASR.
- Audio is extracted in the browser and sent as short WAV chunks.
- This keeps the prototype lightweight and avoids ffmpeg/server-side media processing.

For a production system, consider adding:

- object storage direct upload
- asynchronous media processing jobs
- server-side audio extraction/transcoding
- long-video ASR task queues
- asset library and team workspace
- CDN/VOD integration
- live stream/RTC integration
- analytics for clip performance and content reuse

## License

This repository is provided for product demo and learning purposes. Add a license before using it in a production or commercial context.
