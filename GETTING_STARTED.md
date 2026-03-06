# Getting Started with PDF API Hub

Complete guide to set up and run the PDF API Hub platform locally or with Docker.

## Prerequisites

- **Java 21+** - For running the Spring Boot backend
- **Node.js 20+** - For running the Next.js frontend
- **Docker & Docker Compose** (optional) - For containerized deployment
- **Maven** - Included as wrapper (./mvnw)
- **npm** - Comes with Node.js

## Quick Start (Recommended)

### Option 1: Docker Compose (Easiest)

Run the entire stack with one command:

```bash
# From the project root
docker-compose up -d
```

Access the services:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **PostgreSQL**: localhost:5432

To stop:
```bash
docker-compose down
```

### Option 2: Local Development

#### Step 1: Start the Backend

```bash
cd backend
./mvnw spring-boot:run
```

The backend will start on http://localhost:8080

Access:
- **API Base**: http://localhost:8080/api
- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **H2 Console**: http://localhost:8080/h2-console (JDBC URL: `jdbc:h2:mem:pdfapidb`, user: `sa`, password: empty)

#### Step 2: Start the Frontend

Open a new terminal:

```bash
cd frontend
npm install     # First time only
npm run dev
```

The frontend will start on http://localhost:3000

## Using the Platform

### 1. Create an API Key

1. Navigate to http://localhost:3000/keys
2. Click "Create New Key"
3. Fill in the form:
   - Name: "My Test Key"
   - Description: "For testing"
   - Request Limit: 1000
4. Click "Generate Key"
5. Copy and save the API key securely

### 2. Use the PDF Tools (Web Interface)

1. Navigate to http://localhost:3000/tools
2. Select a tool tab (Merge, Split, Compress, etc.)
3. Upload your PDF file(s)
4. Configure options
5. Click the operation button
6. Download the result

### 3. Use the API Directly

```bash
# Merge PDFs
curl -X POST http://localhost:8080/api/pdf/merge \
  -F "files=@document1.pdf" \
  -F "files=@document2.pdf"

# Split PDF
curl -X POST http://localhost:8080/api/pdf/split \
  -F "file=@document.pdf" \
  -F "pagesPerSplit=2"

# Add Watermark
curl -X POST http://localhost:8080/api/pdf/watermark \
  -F "file=@document.pdf" \
  -F "text=CONFIDENTIAL" \
  -F "opacity=0.3" \
  -F "fontSize=50" \
  -F "rotation=45"

# Compress PDF
curl -X POST http://localhost:8080/api/pdf/compress \
  -F "file=@document.pdf" \
  -F "quality=MEDIUM"

# Encrypt PDF
curl -X POST http://localhost:8080/api/pdf/encrypt \
  -F "file=@document.pdf" \
  -F "password=myPassword" \
  -F "allowPrinting=false"

# Decrypt PDF
curl -X POST http://localhost:8080/api/pdf/decrypt \
  -F "file=@encrypted.pdf" \
  -F "password=myPassword"
```

### 4. Download Processed Files

The API returns a response like:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "fileName": "merged_1234567890.pdf",
    "downloadUrl": "/api/files/download/merged_1234567890.pdf",
    "fileSizeBytes": 102400,
    "pageCount": 10,
    "processingTime": "125ms"
  }
}
```

Download the file:
```bash
curl http://localhost:8080/api/files/download/merged_1234567890.pdf -o result.pdf
```

## Project Structure

```
pdfapis/
├── backend/                  # Spring Boot REST API
│   ├── src/
│   ├── pom.xml
│   └── Dockerfile
├── frontend/                 # Next.js Web Application
│   ├── app/                  # Pages and routes
│   ├── components/           # UI components
│   ├── lib/                  # Utilities
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml        # Docker orchestration
└── README.md
```

## Development Workflow

### Backend Development

1. Make changes to Java files in `backend/src/`
2. The Spring Boot DevTools will auto-reload (if configured)
3. Or restart with `./mvnw spring-boot:run`

### Frontend Development

1. Make changes to files in `frontend/app/` or `frontend/components/`
2. Next.js will hot-reload automatically
3. View changes instantly at http://localhost:3000

### Building for Production

**Backend:**
```bash
cd backend
./mvnw clean package
java -jar target/*.jar
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

## Environment Variables

### Backend (.env or application.yml)
- `SERVER_PORT` - API port (default: 8080)
- `SPRING_DATASOURCE_URL` - Database URL
- `APP_PDF_MAX_FILE_SIZE_MB` - Max upload size (default: 50)

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL` - Backend API URL (default: http://localhost:8080/api)

## Troubleshooting

### Backend won't start
- Check if port 8080 is available
- Verify Java 21+ is installed: `java --version`
- Check logs for error messages

### Frontend won't start
- Check if port 3000 is available
- Verify Node.js 20+ is installed: `node --version`
- Run `npm install` again if needed

### Docker issues
- Ensure Docker daemon is running
- Check Docker logs: `docker-compose logs`
- Rebuild containers: `docker-compose up --build`

### API connection errors
- Verify backend is running on port 8080
- Check CORS settings if accessing from different origin
- Ensure `NEXT_PUBLIC_API_URL` points to correct backend URL

## Next Steps

1. **Explore API Documentation**: Visit http://localhost:8080/swagger-ui.html
2. **Check Web Docs**: Visit http://localhost:3000/docs
3. **Manage API Keys**: Visit http://localhost:3000/keys
4. **Try PDF Tools**: Visit http://localhost:3000/tools

## Production Deployment

For production deployment:

1. Use PostgreSQL instead of H2 database
2. Configure proper security settings
3. Set up HTTPS/TLS
4. Configure rate limiting
5. Set up monitoring and logging
6. Use environment-specific configuration

See individual README files in `backend/` and `frontend/` for more details.

## Support

For issues or questions:
- Check the documentation at http://localhost:3000/docs
- Review the Swagger API docs at http://localhost:8080/swagger-ui.html
- Open an issue on GitHub

---

Built with Spring Boot, Next.js, Shadcn UI, and modern web technologies.
