# Fact-Check Truth Layer

Fact-Check Truth Layer is a PDF claim-verification app. The frontend extracts text from an uploaded PDF in the browser, sends the extracted document text to an n8n webhook, and displays claim-by-claim verification results with confidence, corrections, sources, and an overall accuracy summary.

## Live Demo

Try the deployed app here:

https://cog-culture-assessment.vercel.app/

## Screenshots

![Homepage](Screenshots/homepage.jpeg)

![Extracting PDF text](Screenshots/extracting.jpeg)

![Verification results](Screenshots/results.jpeg)

![n8n workflow](Screenshots/n8nworkflow.jpeg)

## Features

- PDF upload with browser-side text extraction using PDF.js
- Drag-and-drop upload experience
- Document stats for page count, word count, and character count
- n8n webhook integration for claim extraction and fact-checking
- Tavily search evidence collection inside the n8n workflow
- AI-generated claim classifications: `VERIFIED`, `INACCURATE`, and `FALSE`
- Result summary dashboard with accuracy rate
- Claim filters and expandable claim details
- Source links and corrected facts when available

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS 4
- Axios
- PDF.js
- n8n
- Groq chat models
- Tavily Search

## Project Structure

```text
.
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ClaimCard.jsx
│   │   │   ├── Icons.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── PDFUploadSection.jsx
│   │   │   └── ResultsDisplay.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── n8n/
│   └── fact-check-workflow.json
├── Screenshots/
└── README.md
```

## How It Works

1. The user uploads a PDF in the React app.
2. PDF.js extracts the document text locally in the browser.
3. The frontend sends a JSON payload to the configured n8n webhook.
4. n8n extracts verifiable factual claims from the document text.
5. Each claim is searched with Tavily to collect supporting evidence.
6. An AI fact-checking agent classifies each claim and returns structured JSON.
7. The frontend renders summary metrics and expandable claim cards.

## Frontend Setup

Install dependencies:

```bash
cd frontend
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL shown by Vite, usually:

```text
http://127.0.0.1:5173/
```

Build for production:

```bash
npm run build
```

Run lint checks:

```bash
npm run lint
```

## n8n Workflow Setup

1. Open n8n.
2. Import `n8n/fact-check-workflow.json`.
3. Configure credentials for:
   - Groq
   - Tavily
4. Activate the workflow.
5. Copy the production webhook URL from the Webhook node.
6. Update the webhook URL in `frontend/src/App.jsx` if your n8n URL is different.

The frontend currently posts to:

```text
https://abhishek1480.app.n8n.cloud/webhook/5d37cc73-0a60-4da7-b0df-a330b4b638a1
```

## Webhook Payload

The frontend sends this payload to n8n:

```json
{
  "documentId": "doc_1710000000000",
  "fileName": "document.pdf",
  "uploadedAt": "2026-05-08T12:00:00.000Z",
  "text": "Extracted PDF text..."
}
```

## Expected Webhook Response

The UI expects n8n to return JSON in this shape:

```json
{
  "success": true,
  "summary": {
    "total_claims": 3,
    "verified": 1,
    "inaccurate": 1,
    "false": 1
  },
  "results": [
    {
      "claim": "Example claim",
      "status": "VERIFIED",
      "confidence": 95,
      "correct_fact": "",
      "source_url": "https://example.com/source",
      "explanation": "Evidence supports the claim."
    }
  ]
}
```

## Notes

- The app performs PDF text extraction in the browser; uploaded PDFs are not directly sent to n8n.
- Only extracted text is sent to the webhook.
- Fact-checking quality depends on the extracted text, search results, source quality, and AI model output.
- Treat results as review assistance, not as a final editorial or legal authority.
- The production build may warn that the PDF.js worker chunk is large. That is expected for PDF.js.

## License

No license has been specified yet.
