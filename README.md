# AI-Powered Doctors & Patient Management System

A full-stack clinical hub for patient and appointment management powered by Google Gemini AI.

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up your Gemini API Key in `.env.local` (or leave it to use the built-in fast mock):
   ```
   GEMINI_API_KEY="your-real-key"
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

## Cloud Run Deployment

1. Make sure you have the Google Cloud SDK installed.
2. Build and submit to Google Cloud Build:
   ```bash
   gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/clinical-hub
   ```
3. Deploy to Cloud Run:
   ```bash
   gcloud run deploy clinical-hub \
     --image gcr.io/YOUR_PROJECT_ID/clinical-hub \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars GEMINI_API_KEY="your-real-key"
   ```
