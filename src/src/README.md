
# NexaAI ✨

### Intelligence. Simplicity. Freedom.

NexaAI is a modern, open-source personal AI assistant built with React and Node.js.

It provides a clean chat experience with conversation history and an extensible backend that connects to AI providers through a compatible chat API.

## Preview


A modern, responsive interface designed for desktop and mobile devices.

## Features

- 🤖 AI-powered conversations
- 💬 Multiple chat sessions
- 💾 Conversation history stored locally
- 🌙 Dark and light themes
- 📱 Responsive user interface
- ⚡ React and Vite frontend
- 🔒 API keys kept on the backend
- 🔌 Configurable AI provider endpoint

## Tech Stack

| Technology | Purpose |
|------------|---------|
| React | Frontend |
| Vite | Development and build |
| CSS | User interface |
| Node.js | Backend runtime |
| Express | API server |
| Lucide React | Icons |
| localStorage | Local chat history |

## Getting Started

### Requirements

- Node.js 18 or later
- npm
- An AI provider with a compatible chat completions API

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/NexaAI.git
```

### 2. Enter the project

```bash
cd NexaAI
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

Copy the contents of `.env.example` into it.

Add your AI provider credentials:

```env
AI_API_KEY=your_api_key
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
PORT=3001
NODE_ENV=development
```

Never commit your `.env` file.

### 5. Start NexaAI

```bash
npm run dev
```

Open:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Backend health status |
| POST | /api/chat | Generate an AI response |

### Example chat request

```json
{
  "messages": [
    {
      "role": "user",
      "content": "Hello NexaAI!"
    }
  ]
}
```

### Example response

```json
{
  "reply": "Hello! How can I help you today?"
}
```

## Production Build

Build the frontend:

```bash
npm run build
```

Run the production server:

```bash
NODE_ENV=production npm start
```

The Express server serves the production frontend and API.

## Security

- Keep API keys in environment variables.
- Never upload `.env` to GitHub.
- Do not expose API credentials in frontend code.
- Use HTTPS in production.
- Add rate limiting and authentication before deploying a public instance.

## Roadmap

- [x] Modern chat interface
- [x] Multiple conversations
- [x] Local conversation history
- [x] Dark and light themes
- [x] AI API integration
- [ ] Streaming responses
- [ ] Voice interaction
- [ ] PDF document analysis
- [ ] User accounts
- [ ] Additional AI providers

## Contributing

Contributions are welcome!

1. Fork this repository.
2. Create a feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request.

Please keep contributions focused, documented and easy to understand.

## License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for details.

---

Made with ❤️ by the NexaAI community.
