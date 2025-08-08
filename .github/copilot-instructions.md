<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Quillion App - Copilot Instructions

This is an Expo TypeScript React Native app for PDF/PPT quiz generation with the following characteristics:

## Project Structure
- Uses Expo Router for navigation
- Modular architecture with separate concerns: types, API client, hooks, components, screens
- No external UI libraries - uses React Native primitives with StyleSheet
- TypeScript throughout with strict typing

## Key Features
- File upload (PDF/PPT) to generate quizzes
- Two main screens: Upload and Questions display
- Real-time polling for job status
- Accessibility support with testIDs and labels
- Minimalist design with one accent color

## Technical Guidelines
- Use functional components with hooks
- Keep styles in component files using StyleSheet
- Maintain strict TypeScript typing (no 'any')
- Use FlatList for performant lists
- Follow React Native accessibility guidelines
- Use Expo DocumentPicker for file selection

## API Integration
- REST API with multipart uploads
- Job polling mechanism for async processing
- Error handling and loading states
- Local development against localhost:3000

Please follow these patterns when suggesting code changes or additions.
