# Genxie

**Genxie** is a dynamic content-generation platform for reports, resumes, essays, synopsis documents, and other structured writing tasks. Users can provide prompts to generate documents, edit them in-app, and export their creations in PDF or DOCX formats. The project now supports a hybrid AI stack with Ollama as the primary backend and Gemini as fallback.

---

## Features

- **AI-Powered Content Generation**: Create documents based on your input prompts using Ollama or Gemini.
- **Prompt Templates**: Different prompt rules improve structure and output quality for reports, resumes, synopsis, and abstracts.
- **In-App Editing**: Edit the generated content in a feature-rich editor.
- **Export Options**: Download your documents as PDF or DOCX.
- **User-Friendly UI**: Intuitive design for a seamless user experience.

---

## Tech Stack

- **Frontend**: React, Tailwind CSS
- **AI Integration**: Ollama local API with Gemini fallback
- **File Export**: PDF and DOCX generation libraries

---

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- If you want to use Ollama, install and run the Ollama app or server locally.

### Setup

1. **Clone the Repository**

   ```bash
   git clone <repo-url>
   cd genxie
   ```

2. **Add `.env.local` for AI integration**

   Create a `.env.local` file in the root directory of the project and add one of the following setups:

   ```bash
   # Default hybrid flow
   AI_PROVIDER=hybrid

   # Primary local model
   OLLAMA_BASE_URL=http://localhost:11434
   OLLAMA_MODEL=mistral:7b
   OLLAMA_FALLBACK_MODEL=phi3:mini

   # Gemini backup
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-1.5-flash-001
   ```

   If `AI_PROVIDER` is not set, the app uses the hybrid flow by default.

   The prompt logic lives in `src/lib/documentPrompts.js`, which keeps the document instructions consistent and lets reports and resumes use different generation instructions.

### Installation

```bash
npm run dev
# or
yarn dev
```

### Access the Application

Open [http://localhost:3000](http://localhost:3000) in your browser to access the application.

## Contributing

We welcome contributions from the open-source community! Here's how you can help:

1. Fork the repository.
2. Create a feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. Commit your changes:
   ```bash
   git commit -m "Add your descriptive message here"
   ```
4. Push your branch to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```
5. Open a pull request to the main repository.

Feel free to check the issues section for tasks to work on!

## Project Status

Genxie is currently in the development phase. Stay tuned for updates as we build out new features and enhancements.
