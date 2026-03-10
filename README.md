# Code Haven

Welcome to **Code Haven** — a stress-free platform and community for developers to share coding blogs, showcase projects, and explore curated learning resources. 

## 🚀 Features

- **Share Knowledge**: Write and publish coding blogs to help others learn and grow.
- **Showcase Projects**: Display your work with tech stacks and GitHub links.
- **Join Community**: Connect with developers, share ideas, and collaborate.
- **Curated Resources**: Access handpicked learning materials and tools.

## 🛠️ Tech Stack

- **Frontend Framework**: [React](https://react.org/) with [TypeScript](https://www.typescriptlang.org/)
- **Bundler**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/) & Radix UI primitives
- **Routing**: React Router DOM (v6)
- **State & Data Fetching**: TanStack React Query
- **Backend & Database**: [Supabase](https://supabase.com/)
- **Form Handling**: React Hook Form + Zod

## 📦 Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository or download the source code.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory and configure your environment variables (e.g., Supabase credentials).

### Running the Development Server

Start the development server with Vite:

```bash
npm run dev
```

The application will be available at `http://localhost:8080` (or the port specified by Vite in your terminal).

## 📂 Project Structure

- `src/components/`: Reusable UI components (including shadcn/ui components) and user interfaces.
- `src/pages/`: Main application pages (`Index`, `Blogs`, `Projects`, `Dashboard`, `Auth`, etc.).
- `src/hooks/`: Custom React logic and hooks.
- `src/lib/`: Utility functions and configuration files.
- `src/integrations/`: Third-party tools setup (e.g., Supabase).

## 📜 Available Scripts

- `npm run dev`: Starts the development server.
- `npm run build`: Builds the app for production.
- `npm run lint`: Runs ESLint to check for code quality and formatting issues.
- `npm run preview`: Previews the production build locally.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Let's build a better learning platform together.
