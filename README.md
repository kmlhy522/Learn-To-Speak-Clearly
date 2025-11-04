
# Learn to Speak Clearly

This is a minimal React + Vite TypeScript project for the "Learn to Speak Clearly" English speaking coach.
It includes:
- Speech recognition (Web Speech API)
- Simple analysis and correction heuristics
- Text-to-Speech (SpeechSynthesis)
- Local progress tracking via localStorage
- Embedded Claude artifact (iframe)

## Quick start (locally)
1. Install dependencies:
   ```
   npm install
   ```
2. Run dev server:
   ```
   npm run dev
   ```
3. Open http://localhost:5173

## Deploy to Vercel (recommended)
1. Create a GitHub repository and push these files.
2. Go to https://vercel.com and sign up.
3. Choose "Import Project" -> Connect GitHub -> Select your repository.
4. Use default build settings (Vite). Deploy.
5. After deploy, your site will be available at: `https://<your-project>.vercel.app`

Note: The project uses client-side APIs (SpeechRecognition & SpeechSynthesis). For best results use Chrome, Edge, or Safari.

