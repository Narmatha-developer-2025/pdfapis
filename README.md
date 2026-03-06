# PDF API Hub

A comprehensive REST API platform for automating document and image processing workflows. Built with Spring Boot and Java, offering high-performance PDF manipulation capabilities.

## Features

### PDF Manipulation APIs
- **Merge PDFs** - Combine multiple PDF files into one document
- **Split PDFs** - Divide PDF into multiple documents
- **Compress PDFs** - Reduce file size while maintaining quality
- **Watermark PDFs** - Add text watermarks with customizable opacity, size, and rotation
- **Encrypt/Decrypt PDFs** - Password-protect PDFs with configurable permissions
- **PDF to Images** - Convert PDF pages to image formats (coming soon)
- **HTML/URL to PDF** - Generate PDFs from web content (coming soon)

### Core Features
- RESTful API endpoints with Swagger/OpenAPI documentation
- API key authentication and management
- Request tracking and rate limiting
- File upload support (up to 50MB)
- Docker containerization
- PostgreSQL database for production
- H2 in-memory database for development

## Tech Stack

### Backend
- **Framework**: Spring Boot 4.0.3, Java 21
- **PDF Processing**: Apache PDFBox 3.0.1, iText 8.0.3
- **Database**: PostgreSQL (production), H2 (development)
- **Documentation**: Swagger/OpenAPI 3.0

### Frontend
- **Framework**: Next.js 14 with TypeScript
- **UI Components**: Shadcn UI + Radix UI
- **Styling**: Tailwind CSS
- **Icons**: Lucide Icons

### DevOps
- **Containerization**: Docker & Docker Compose
- **Deployment**: Standalone Docker containers

## Getting Started

### Prerequisites
- Java 21 or higher
- Maven 3.9+
- Docker & Docker Compose (for containerized deployment)

### Local Development

#### Backend

1. Navigate to the backend directory:
```bash
cd backend
```

2. Run the application:
```bash
./mvnw spring-boot:run
```

3. Access the API:
- Swagger UI: http://localhost:8080/swagger-ui.html
- API Docs: http://localhost:8080/api-docs
- H2 Console: http://localhost:8080/h2-console

#### Frontend

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Access the application:
- Homepage: http://localhost:3000
- PDF Tools: http://localhost:3000/tools
- API Keys: http://localhost:3000/keys
- Documentation: http://localhost:3000/docs

### Docker Deployment

1. Build and run with Docker Compose:
```bash
docker-compose up -d
```

2. Access the services:
- Backend API: http://localhost:8080
- PostgreSQL: localhost:5432
- Frontend (when ready): http://localhost:3000

3. Stop the services:
```bash
docker-compose down
```

## API Usage

### Creating an API Key

```bash
curl -X POST http://localhost:8080/api/keys \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My App",
    "description": "API key for testing",
    "requestLimit": 1000
  }'
```

### Merge PDFs

```bash
curl -X POST http://localhost:8080/api/pdf/merge \
  -F "files=@document1.pdf" \
  -F "files=@document2.pdf"
```

### Split PDF

```bash
curl -X POST http://localhost:8080/api/pdf/split \
  -F "file=@document.pdf" \
  -F "pagesPerSplit=2"
```

### Add Watermark

```bash
curl -X POST http://localhost:8080/api/pdf/watermark \
  -F "file=@document.pdf" \
  -F "text=CONFIDENTIAL" \
  -F "opacity=0.3" \
  -F "fontSize=50" \
  -F "rotation=45"
```

### Encrypt PDF

```bash
curl -X POST http://localhost:8080/api/pdf/encrypt \
  -F "file=@document.pdf" \
  -F "password=mySecretPassword" \
  -F "allowPrinting=false"
```

### Decrypt PDF

```bash
curl -X POST http://localhost:8080/api/pdf/decrypt \
  -F "file=@encrypted.pdf" \
  -F "password=mySecretPassword"
```

## Project Structure

```
pdfapis/
├── backend/                  # Spring Boot backend
│   ├── src/main/java/com/dreamtusk/demo/
│   │   ├── controller/       # REST API controllers
│   │   ├── service/          # Business logic
│   │   ├── repository/       # Data access layer
│   │   ├── entity/           # JPA entities
│   │   ├── dto/              # Data transfer objects
│   │   ├── config/           # Configuration classes
│   │   └── exception/        # Exception handling
│   ├── Dockerfile
│   └── pom.xml
├── frontend/                 # Next.js frontend
│   ├── app/                  # Next.js App Router
│   │   ├── page.tsx          # Landing page
│   │   ├── tools/            # PDF manipulation tools
│   │   ├── keys/             # API key management
│   │   └── docs/             # API documentation
│   ├── components/ui/        # Shadcn UI components
│   ├── lib/                  # Utilities and API client
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml        # Docker orchestration
└── README.md
```

## API Endpoints

### PDF Operations
- `POST /api/pdf/merge` - Merge multiple PDFs
- `POST /api/pdf/split` - Split PDF into parts
- `POST /api/pdf/compress` - Compress PDF file
- `POST /api/pdf/watermark` - Add watermark to PDF
- `POST /api/pdf/encrypt` - Encrypt PDF with password
- `POST /api/pdf/decrypt` - Decrypt password-protected PDF

### API Key Management
- `POST /api/keys` - Create new API key
- `GET /api/keys` - List all API keys
- `GET /api/keys/{id}` - Get API key details
- `DELETE /api/keys/{id}/revoke` - Revoke API key
- `DELETE /api/keys/{id}` - Delete API key

### File Management
- `GET /api/files/download/{fileName}` - Download processed file

## Configuration

### Application Settings (application.yml)

```yaml
server:
  port: 8080

spring:
  servlet:
    multipart:
      max-file-size: 50MB
      max-request-size: 50MB

app:
  pdf:
    max-pages: 1000
    max-file-size-mb: 50
    temp-dir: ${java.io.tmpdir}/pdfapi
```

## Development Roadmap

- [x] PDF Merge, Split, Compress
- [x] Watermarking
- [x] Encryption/Decryption
- [x] API Key Management
- [x] Swagger Documentation
- [x] Docker Support
- [ ] HTML/URL to PDF conversion
- [ ] PDF to Image conversion
- [ ] Image to PDF conversion
- [ ] PDF OCR and text extraction
- [ ] Frontend dashboard
- [ ] Rate limiting middleware
- [ ] Usage analytics
- [ ] Webhook support

## License

MIT License

## Support

For issues and questions, please open an issue on GitHub.