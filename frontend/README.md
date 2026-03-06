# PDF API Hub - Frontend

Modern Next.js frontend for the PDF API Hub platform with Shadcn UI components.

## Features

- **Landing Page** - Showcase platform features and capabilities
- **PDF Tools** - Interactive UI for all PDF operations:
  - Merge multiple PDFs
  - Split PDFs by page count
  - Compress PDF files
  - Add watermarks with customization
  - Encrypt/Decrypt PDFs
- **API Key Management** - Create, view, and manage API keys
- **API Documentation** - Complete endpoint reference with examples
- **Modern UI** - Built with Shadcn UI and Tailwind CSS

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Shadcn UI** - Beautiful, accessible component library
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API requests
- **Lucide Icons** - Modern icon library

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- Backend API running on http://localhost:8080

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Update the API URL in `.env` if needed:
```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Building for Production

```bash
npm run build
npm start
```

## Docker Deployment

The frontend is configured for Docker deployment with standalone output:

```bash
docker build -t pdfapi-frontend .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://localhost:8080/api pdfapi-frontend
```

Or use docker-compose from the project root:

```bash
docker-compose up -d
```

## Project Structure

```
frontend/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Landing page
│   ├── tools/page.tsx     # PDF manipulation tools
│   ├── keys/page.tsx      # API key management
│   ├── docs/page.tsx      # API documentation
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── components/
│   └── ui/                # Shadcn UI components
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── label.tsx
│       └── tabs.tsx
├── lib/
│   ├── api.ts             # API client and service functions
│   └── utils.ts           # Utility functions
├── public/                # Static assets
├── Dockerfile            # Docker configuration
├── next.config.js        # Next.js configuration
├── tailwind.config.ts    # Tailwind CSS configuration
└── tsconfig.json         # TypeScript configuration
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:8080/api` |

## API Integration

The frontend integrates with the backend REST API through the `lib/api.ts` module:

```typescript
import { pdfService } from '@/lib/api'

// Merge PDFs
const response = await pdfService.merge(files)

// Split PDF
const response = await pdfService.split(file, pagesPerSplit)

// Add watermark
const response = await pdfService.watermark(file, text, options)
```

## Customization

### Theme

The app uses Shadcn UI with a customizable color palette. Edit `app/globals.css` to change theme colors:

```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --secondary: 210 40% 96.1%;
  /* ... more colors */
}
```

### Components

All UI components are in `components/ui/` and can be customized as needed. They follow the Shadcn UI conventions and are built with Radix UI primitives.

## License

MIT
