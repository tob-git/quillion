# Quillion - PDF/PPT Quiz Generator

A React Native Expo app that generates interactive quiz questions from PDF and PowerPoint files.

## Features

- 📄 Upload PDF or PowerPoint files
- ❓ Generate Multiple Choice Questions (MCQ)
- ✍️ Generate Short Answer Questions  
- 🔄 Real-time job status polling
- 📱 Responsive mobile-first design
- ♿ Accessibility support
- 🎨 Minimalist UI with React Native primitives

## Tech Stack

- **Framework**: Expo 53 with TypeScript
- **Navigation**: Expo Router (file-based routing)
- **UI**: React Native primitives with StyleSheet
- **File Handling**: Expo DocumentPicker
- **API**: REST API with polling mechanism
- **Architecture**: Modular structure with hooks, components, and utilities

## Project Structure

```
├── app/                    # Expo Router screens
│   ├── _layout.tsx        # Root layout
│   ├── index.tsx          # Upload screen
│   └── questions/
│       └── [jobId].tsx    # Questions display screen
├── src/
│   ├── api/               # API layer
│   │   ├── client.ts      # HTTP client
│   │   └── jobs.ts        # Job-related API calls
│   ├── components/        # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── FileCard.tsx
│   │   ├── MCQItem.tsx
│   │   ├── ShortAnswerItem.tsx
│   │   └── ...
│   ├── hooks/             # Custom React hooks
│   │   └── useUploadJob.ts
│   ├── utils/             # Utility functions
│   │   └── format.ts
│   ├── constants.ts       # App constants
│   ├── theme.ts           # Theme configuration
│   └── types.ts           # TypeScript types
└── assets/                # Static assets
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- Expo CLI
- iOS Simulator or Android Emulator (for testing)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npx expo start
   ```

3. Open the app:
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator  
   - Scan QR code with Expo Go app on physical device

### Local Server Setup

The app expects a local server running on `http://localhost:3000` with the following endpoints:

#### POST /uploads
Upload a file and receive a job ID:
```typescript
// Request: multipart/form-data with "file" field
// Response:
{
  "jobId": "string",
  "status": "processing"
}
```

#### GET /jobs/:jobId
Get job status and results:
```typescript
// Processing response:
{
  "jobId": "string", 
  "status": "processing"
}

// Completed response:
{
  "jobId": "string",
  "status": "done",
  "questions": {
    "mcq": [
      {
        "id": "string",
        "question": "string", 
        "options": ["string"],
        "answerIndex": 0,
        "explanation": "string"
      }
    ],
    "short": [
      {
        "id": "string",
        "prompt": "string",
        "expectedKeywords": ["string"]
      }
    ]
  },
  "meta": {
    "sourceFile": "string",
    "pages": 5
  }
}
```

## Usage

1. **Upload**: Select a PDF or PowerPoint file using the file picker
2. **Generate**: Tap "Generate Questions" to upload and start processing
3. **Review**: View generated MCQ and short answer questions
4. **Interact**: 
   - Select MCQ options to see correct answers and explanations
   - Type short answers and check for keyword matches
5. **Repeat**: Use "New Upload" to start over with a different file

## Configuration

Key configuration options in `src/constants.ts`:

```typescript
export const API_BASE_URL = "http://localhost:3000";
export const POLL_INTERVAL_MS = 1200;  // Polling frequency
export const MAX_POLL_ATTEMPTS = 50;   // ~60 second timeout
```

## Accessibility

The app includes comprehensive accessibility support:

- Screen reader labels
- Semantic roles  
- Focus management
- testID attributes for automated testing
- High contrast color scheme
- Large touch targets (48px minimum)

## Development

### Adding New Components

1. Create component in `src/components/`
2. Follow existing patterns:
   - Use TypeScript interfaces for props
   - Include accessibility attributes
   - Add testID for testing
   - Use theme constants for styling

### API Integration

- All API calls go through `src/api/client.ts`
- Error handling with custom `ApiError` class
- Request timeout and retry logic
- Type-safe responses

### Testing

The app includes testID attributes on key elements:

```typescript
// Upload screen
testID="pick-file"
testID="generate-btn" 
testID="error-banner"

// Questions screen  
testID="processing-state"
testID="mcq-list"
testID="short-list"
testID="new-upload-btn"
```

## Building for Production

```bash
# Build for iOS
npx expo build:ios

# Build for Android  
npx expo build:android

# Build for web
npx expo build:web
```

## License

MIT License - see LICENSE file for details.
