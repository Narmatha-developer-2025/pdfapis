# PDF Services Documentation

Complete documentation for all 14 PDF processing services in the PDF API Hub.

**Base URL:** `http://localhost:8080/api/pdf`
**Authentication:** JWT Bearer token (required)
**Free Trial:** Each service has a daily free usage limit for website users (JWT auth only)

---

## Table of Contents

1. [Free Trial System](#free-trial-system)
2. [Dependencies & Licensing](#dependencies--licensing)
3. [Generate PDF](#1-generate-pdf)
4. [Parse & Extract](#2-parse--extract)
5. [Merge PDF](#3-merge-pdf)
6. [Split PDF](#4-split-pdf)
7. [Compress PDF](#5-compress-pdf)
8. [Lock PDF](#6-lock-pdf)
9. [Unlock PDF](#7-unlock-pdf)
10. [Add Watermark](#8-add-watermark)
11. [Remove Watermark](#9-remove-watermark)
12. [PDF to Image](#10-pdf-to-image)
13. [Image to PDF](#11-image-to-pdf)
14. [PDF OCR](#12-pdf-ocr)
15. [Image OCR](#13-image-ocr)
16. [Error Responses](#error-responses)
17. [OCR Setup](#ocr-setup)

---

## Free Trial System

Every logged-in website user gets a daily free trial for each service. No purchase required.

### How It Works

```
User uploads file → Check free_trial_usage table → Under daily limit?
                                                      ├── YES → Process for FREE, increment count
                                                      └── NO  → HTTP 429: "Buy credits to continue"
```

### Rules

- Free trial is **website-only** (JWT Bearer token authentication)
- API key requests (`X-API-Key` header) always require purchased credits — no free trial
- Limits reset every day at midnight (tracked by `usage_date`)
- Each service has its own independent daily limit
- Any logged-in user automatically gets free trial — no opt-in needed

### Daily Limits Per Service

| Service | Credits (API Key) | Free Trial (Website) |
|---------|:-----------------:|:--------------------:|
| PDF to Image | 2 | 3/day |
| Image to PDF | 2 | 3/day |
| Merge PDF | 3 | 2/day |
| Split PDF | 3 | 2/day |
| Compress PDF | 2 | 3/day |
| Lock PDF | 2 | 3/day |
| Unlock PDF | 2 | 3/day |
| Remove Watermark | 5 | 2/day |
| Add Watermark | 3 | 2/day |
| PDF OCR | 5 | 2/day |
| Image OCR | 5 | 2/day |
| Parse & Extract | 4 | 2/day |
| Generate PDF | 3 | 3/day |

### Free Trial Exhausted Response

```json
{
  "success": false,
  "message": "Free trial limit reached for merge-pdf. Daily limit: 2. Buy credits to continue.",
  "data": null,
  "timestamp": "2026-03-13T10:00:00"
}
```

**HTTP Status:** `429 Too Many Requests`

---

## Dependencies & Licensing

All libraries used are **free and open-source** for commercial use.

| Library | Version | License | Used For |
|---------|---------|---------|----------|
| Apache PDFBox | 3.0.1 | Apache 2.0 | PDF to Image, Image to PDF, Merge, Split, Compress, Lock, Unlock, Watermark (add/remove), Parse & Extract, PDF OCR (rendering) |
| Playwright | 1.41.0 | Apache 2.0 | Generate PDF (headless Chromium — renders URL, HTML, CSS with full JS support) |
| Tess4J | 5.11.0 | Apache 2.0 | PDF OCR, Image OCR |
| Tesseract | 4.x/5.x | Apache 2.0 | OCR engine (system dependency) |

**Removed:** iTextPDF (AGPL), OpenHTMLToPDF (LGPL) — replaced with Playwright (Apache 2.0, free for production)

---

## Response Formats

### PdfProcessingResponse (file output)

```json
{
  "success": true,
  "message": "PDFs merged successfully",
  "data": {
    "file_name": "merged_1710312000000.pdf",
    "download_url": "/api/files/download/merged_1710312000000.pdf",
    "file_size_bytes": 245780,
    "page_count": 10,
    "processing_time": "152ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

### TextExtractionResponse (text output)

```json
{
  "success": true,
  "message": "PDF parsed successfully",
  "data": {
    "extracted_text": "Lorem ipsum dolor sit amet...",
    "page_count": 5,
    "word_count": 1250,
    "metadata": {
      "title": "My Document",
      "author": "John Doe",
      "total_pages": "5"
    },
    "processing_time": "89ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 1. Generate PDF

Unified PDF generation service that converts a URL, HTML content, or HTML+CSS into a PDF document using a headless Chromium browser. Supports JavaScript rendering, viewport control, wait times, and CSS injection.

**Library:** Playwright (Apache 2.0) — headless Chromium

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/generate` |
| **Content-Type** | `application/json` |
| **Service Key** | `generate-pdf` |
| **Free Trial** | 3/day |
| **Credits** | 3 |

### Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|:--------:|---------|-------------|
| `url` | String | Conditional | — | Web page URL. Required if `html_content` is not provided |
| `html_content` | String | Conditional | — | Raw HTML markup. Required if `url` is not provided |
| `css_content` | String | No | — | CSS styles injected into `html_content` (ignored when using `url`) |
| `wait_till` | Integer | No | `0` | Wait time in ms before PDF capture (useful for JS-rendered content) |
| `full_page` | Boolean | No | `true` | Capture full scrollable page height |
| `view_port_width` | Integer | No | `1080` | Browser viewport width in pixels |
| `view_port_height` | Integer | No | `720` | Browser viewport height in pixels |
| `output_format` | String | No | `url` | `"url"` returns download link, `"file"` returns binary PDF |
| `output_filename` | String | No | — | Custom filename (without `.pdf` extension) |

### Features

- **Full JavaScript support** — renders SPAs, dynamic content, charts
- **CSS injection** — provide separate CSS to style HTML content
- **Viewport control** — set exact browser dimensions for pixel-perfect rendering
- **Wait time** — delay capture for JS/animations to complete
- **Dual output** — get a download URL or raw PDF bytes

### Example 1: URL to PDF

```bash
curl -X POST http://localhost:8080/api/pdf/generate \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com",
    "view_port_width": 1920,
    "view_port_height": 1080,
    "wait_till": 2000
  }'
```

### Example 2: HTML + CSS to PDF

```bash
curl -X POST http://localhost:8080/api/pdf/generate \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "html_content": "<html><body><h1>Invoice #1234</h1><p>Amount: $500</p></body></html>",
    "css_content": "body { font-family: Arial; } h1 { color: #333; }",
    "output_filename": "invoice-1234"
  }'
```

### Example 3: Binary PDF response

```bash
curl -X POST http://localhost:8080/api/pdf/generate \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "html_content": "<h1>Hello</h1>",
    "output_format": "file",
    "output_filename": "hello"
  }' \
  --output hello.pdf
```

### Example 4: API Key authentication

```bash
curl -X POST http://localhost:8080/api/pdf/generate \
  -H "X-API-Key: pk_live_abc123..." \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com"
  }'
```

### Response (output_format: "url")

```json
{
  "success": true,
  "message": "PDF generated successfully",
  "data": {
    "file_name": "invoice-1234.pdf",
    "download_url": "/api/files/download/invoice-1234.pdf",
    "file_size_bytes": 45200,
    "processing_time": "1200ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

### Response (output_format: "file")

Returns raw PDF bytes with headers:
- `Content-Type: application/pdf`
- `Content-Disposition: attachment; filename="invoice-1234.pdf"`

### Setup

Install Chromium browser for Playwright:

```bash
cd backend
JAVA_HOME=$(/usr/libexec/java_home -v 21) mvn exec:java \
  -e -Dexec.mainClass=com.microsoft.playwright.CLI \
  -Dexec.args="install chromium"
```

---

## 2. Parse & Extract

Extracts text content and metadata from a PDF. Supports two modes: plain text or structured (with metadata). Supports page filtering. For scanned PDFs, use [PDF OCR](#12-pdf-ocr) instead.

**Library:** Apache PDFBox (`PDFTextStripper`, `PDDocumentInformation`)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/parse-extract` |
| **Content-Type** | `application/json` (URL) or `multipart/form-data` (file upload) |
| **Service Key** | `parse-extract` |
| **Free Trial** | 2/day |
| **Credits** | 4 |

### Parameters (API — JSON body)

| Parameter | Type | Required | Default | Description |
|-----------|------|:--------:|---------|-------------|
| `url` | String | Yes | — | Publicly reachable PDF URL |
| `mode` | String | No | `text` | `"text"` (plain text) or `"structured"` (text + metadata per page) |
| `pages` | String | No | `all` | Page filter: `"all"`, `"1-3"`, `"5"`, `"1,3,5-8"` |

### Parameters (Website Try Now — multipart)

| Parameter | Type | Required | Default | Description |
|-----------|------|:--------:|---------|-------------|
| `file` | File | Yes | — | PDF file to parse |
| `mode` | String | No | `text` | `"text"` or `"structured"` |
| `pages` | String | No | `all` | Page filter |

### Modes

| Mode | Description |
|------|-------------|
| `text` | Returns plain concatenated text from selected pages |
| `structured` | Returns text with `--- Page N ---` markers + full document metadata (title, author, creator, producer, dates, encryption status, file size) |

### Page Filter Examples

| Filter | Pages Extracted |
|--------|----------------|
| `all` | All pages |
| `1-3` | Pages 1, 2, 3 |
| `5` | Page 5 only |
| `1,3,5-8` | Pages 1, 3, 5, 6, 7, 8 |

### Example 1: API with URL (structured mode, specific pages)

```bash
curl -X POST http://localhost:8080/api/pdf/parse-extract \
  -H "X-API-Key: pk_live_abc123..." \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://pdfapihub.com/sample.pdf",
    "mode": "structured",
    "pages": "1-3"
  }'
```

### Example 2: Website Try Now (file upload)

```bash
curl -X POST http://localhost:8080/api/pdf/parse-extract \
  -H "Authorization: Bearer <token>" \
  -F "file=@report.pdf" \
  -F "mode=structured" \
  -F "pages=all"
```

### Response (mode: "text")

```json
{
  "success": true,
  "message": "PDF parsed successfully",
  "data": {
    "extracted_text": "Annual Report 2025\n\nExecutive Summary\nThis report covers...",
    "page_count": 3,
    "word_count": 2500,
    "metadata": {
      "source": "https://pdfapihub.com/sample.pdf",
      "total_pages": "25",
      "pages_extracted": "3"
    },
    "processing_time": "250ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

### Response (mode: "structured")

```json
{
  "success": true,
  "message": "PDF parsed successfully",
  "data": {
    "extracted_text": "--- Page 1 ---\nAnnual Report 2025\n--- Page 2 ---\nExecutive Summary\n--- Page 3 ---\nFinancial Overview",
    "page_count": 3,
    "word_count": 2500,
    "metadata": {
      "source": "report.pdf",
      "total_pages": "25",
      "pages_extracted": "3",
      "title": "Annual Report 2025",
      "author": "Jane Smith",
      "creator": "Microsoft Word",
      "producer": "macOS Quartz PDFContext",
      "creation_date": "Thu Mar 01 10:00:00 IST 2026",
      "encrypted": "false",
      "file_size_bytes": "2450000"
    },
    "processing_time": "300ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 3. Merge PDF

Combines multiple PDF files into a single document in the order they are uploaded.

**Library:** Apache PDFBox (`PDFMergerUtility`)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/merge` |
| **Content-Type** | `multipart/form-data` |
| **Service Key** | `merge-pdf` |
| **Free Trial** | 2/day |
| **Credits** | 3 |

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|:--------:|-------------|
| `files` | File[] | Yes | Two or more PDF files to merge |

### Example

```bash
curl -X POST http://localhost:8080/api/pdf/merge \
  -H "Authorization: Bearer <token>" \
  -F "files=@part1.pdf" \
  -F "files=@part2.pdf" \
  -F "files=@part3.pdf"
```

### Response

```json
{
  "success": true,
  "message": "PDFs merged successfully",
  "data": {
    "file_name": "merged_1710312000000.pdf",
    "download_url": "/api/files/download/merged_1710312000000.pdf",
    "file_size_bytes": 567800,
    "page_count": 15,
    "processing_time": "95ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 4. Split PDF

Splits a PDF into multiple smaller documents based on a specified number of pages per split.

**Library:** Apache PDFBox (`Splitter`)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/split` |
| **Content-Type** | `multipart/form-data` |
| **Service Key** | `split-pdf` |
| **Free Trial** | 2/day |
| **Credits** | 3 |

### Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|:--------:|---------|-------------|
| `file` | File | Yes | — | PDF file to split |
| `pagesPerSplit` | Integer | No | `1` | Number of pages per output file |

### Example

```bash
curl -X POST http://localhost:8080/api/pdf/split \
  -H "Authorization: Bearer <token>" \
  -F "file=@document.pdf" \
  -F "pagesPerSplit=5"
```

### Response

Returns a **list** of `PdfProcessingResponse` — one per split file.

```json
{
  "success": true,
  "message": "PDF split successfully",
  "data": [
    {
      "file_name": "split_1_1710312000000.pdf",
      "download_url": "/api/files/download/split_1_1710312000000.pdf",
      "file_size_bytes": 120000,
      "page_count": 5,
      "processing_time": "45ms"
    },
    {
      "file_name": "split_2_1710312000000.pdf",
      "download_url": "/api/files/download/split_2_1710312000000.pdf",
      "file_size_bytes": 98000,
      "page_count": 3,
      "processing_time": "60ms"
    }
  ],
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 5. Compress PDF

Reduces the file size of a PDF document.

**Library:** Apache PDFBox (`PDDocument`)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/compress` |
| **Content-Type** | `multipart/form-data` |
| **Service Key** | `compress-pdf` |
| **Free Trial** | 3/day |
| **Credits** | 2 |

### Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|:--------:|---------|-------------|
| `file` | File | Yes | — | PDF file to compress |
| `quality` | String | No | `MEDIUM` | Compression quality: `LOW`, `MEDIUM`, `HIGH` |

### Quality Levels

| Quality | Description |
|---------|-------------|
| `LOW` | Maximum compression, lower quality images |
| `MEDIUM` | Balanced compression and quality |
| `HIGH` | Minimal compression, best quality |

### Example

```bash
curl -X POST http://localhost:8080/api/pdf/compress \
  -H "Authorization: Bearer <token>" \
  -F "file=@large_document.pdf" \
  -F "quality=MEDIUM"
```

### Response

```json
{
  "success": true,
  "message": "PDF compressed successfully",
  "data": {
    "file_name": "compressed_1710312000000.pdf",
    "download_url": "/api/files/download/compressed_1710312000000.pdf",
    "file_size_bytes": 156000,
    "page_count": 10,
    "processing_time": "200ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 6. Lock PDF

Password-protects a PDF with AES-128 encryption. Optionally restrict printing and copying.

**Library:** Apache PDFBox (`StandardProtectionPolicy`)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/lock` |
| **Content-Type** | `multipart/form-data` |
| **Service Key** | `lock-pdf` |
| **Free Trial** | 3/day |
| **Credits** | 2 |

### Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|:--------:|---------|-------------|
| `file` | File | Yes | — | PDF file to lock |
| `password` | String | Yes | — | Password for encryption |
| `allowPrinting` | Boolean | No | `false` | Allow printing the locked PDF |
| `allowCopying` | Boolean | No | `false` | Allow copying text from the locked PDF |

### Example

```bash
curl -X POST http://localhost:8080/api/pdf/lock \
  -H "Authorization: Bearer <token>" \
  -F "file=@document.pdf" \
  -F "password=MySecurePass123" \
  -F "allowPrinting=true" \
  -F "allowCopying=false"
```

### Response

```json
{
  "success": true,
  "message": "PDF locked successfully",
  "data": {
    "file_name": "encrypted_1710312000000.pdf",
    "download_url": "/api/files/download/encrypted_1710312000000.pdf",
    "file_size_bytes": 234500,
    "page_count": 8,
    "processing_time": "120ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 7. Unlock PDF

Removes password protection from an encrypted PDF. Requires the correct password.

**Library:** Apache PDFBox (`PDDocument`)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/unlock` |
| **Content-Type** | `multipart/form-data` |
| **Service Key** | `unlock-pdf` |
| **Free Trial** | 3/day |
| **Credits** | 2 |

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|:--------:|-------------|
| `file` | File | Yes | Encrypted PDF file |
| `password` | String | Yes | Password used to encrypt the PDF |

### Example

```bash
curl -X POST http://localhost:8080/api/pdf/unlock \
  -H "Authorization: Bearer <token>" \
  -F "file=@encrypted.pdf" \
  -F "password=MySecurePass123"
```

### Response

```json
{
  "success": true,
  "message": "PDF unlocked successfully",
  "data": {
    "file_name": "decrypted_1710312000000.pdf",
    "download_url": "/api/files/download/decrypted_1710312000000.pdf",
    "file_size_bytes": 220000,
    "page_count": 8,
    "processing_time": "90ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 8. Add Watermark

Adds a text watermark to every page of a PDF with configurable opacity, font size, and rotation.

**Library:** Apache PDFBox (`PDPageContentStream`, `PDExtendedGraphicsState`)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/add-watermark` |
| **Content-Type** | `multipart/form-data` |
| **Service Key** | `add-watermark` |
| **Free Trial** | 2/day |
| **Credits** | 3 |

### Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|:--------:|---------|-------------|
| `file` | File | Yes | — | PDF file |
| `text` | String | Yes | — | Watermark text (e.g. "CONFIDENTIAL", "DRAFT") |
| `opacity` | Float | No | `0.3` | Transparency: `0.0` (invisible) to `1.0` (solid) |
| `fontSize` | Integer | No | `50` | Font size in points |
| `rotation` | Float | No | `45` | Rotation angle in degrees |

### Example

```bash
curl -X POST http://localhost:8080/api/pdf/add-watermark \
  -H "Authorization: Bearer <token>" \
  -F "file=@document.pdf" \
  -F "text=CONFIDENTIAL" \
  -F "opacity=0.2" \
  -F "fontSize=60" \
  -F "rotation=45"
```

### Response

```json
{
  "success": true,
  "message": "Watermark added successfully",
  "data": {
    "file_name": "watermarked_1710312000000.pdf",
    "download_url": "/api/files/download/watermarked_1710312000000.pdf",
    "file_size_bytes": 245000,
    "page_count": 5,
    "processing_time": "110ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 9. Remove Watermark

Attempts to remove watermark annotations and optional content groups (OCG) from a PDF.

**Library:** Apache PDFBox (annotation and content stream manipulation)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/remove-watermark` |
| **Content-Type** | `multipart/form-data` |
| **Service Key** | `remove-watermark` |
| **Free Trial** | 2/day |
| **Credits** | 5 |

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|:--------:|-------------|
| `file` | File | Yes | PDF file with watermark |

### How It Works

The service removes watermarks by:
1. Removing annotations with `Watermark` subtype
2. Removing Optional Content Groups (OCG) containing "watermark" in their name
3. Removing document-level watermark catalog entries

> **Note:** This works best on watermarks added as annotations or OCG layers. Watermarks embedded directly into the page content stream may not be fully removable.

### Example

```bash
curl -X POST http://localhost:8080/api/pdf/remove-watermark \
  -H "Authorization: Bearer <token>" \
  -F "file=@watermarked.pdf"
```

### Response

```json
{
  "success": true,
  "message": "Watermark removed successfully",
  "data": {
    "file_name": "no_watermark_1710312000000.pdf",
    "download_url": "/api/files/download/no_watermark_1710312000000.pdf",
    "file_size_bytes": 198000,
    "page_count": 5,
    "processing_time": "75ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 10. PDF to Image

Converts each page of a PDF into an image file.

**Library:** Apache PDFBox (`PDFRenderer`)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/pdf-to-image` |
| **Content-Type** | `multipart/form-data` |
| **Service Key** | `pdf-to-image` |
| **Free Trial** | 3/day |
| **Credits** | 2 |

### Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|:--------:|---------|-------------|
| `file` | File | Yes | — | PDF file to convert |
| `format` | String | No | `png` | Output image format: `png`, `jpg`, `gif` |
| `dpi` | Integer | No | `150` | Image resolution (dots per inch). Higher = better quality, larger files |

### Example

```bash
curl -X POST http://localhost:8080/api/pdf/pdf-to-image \
  -H "Authorization: Bearer <token>" \
  -F "file=@document.pdf" \
  -F "format=png" \
  -F "dpi=300"
```

### Response

Returns a **list** of `PdfProcessingResponse` — one per page.

```json
{
  "success": true,
  "message": "PDF converted to images successfully",
  "data": [
    {
      "file_name": "page_1_1710312000000.png",
      "download_url": "/api/files/download/page_1_1710312000000.png",
      "file_size_bytes": 125400,
      "page_count": 1,
      "processing_time": "230ms"
    }
  ],
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 11. Image to PDF

Converts one or more images into a single PDF document. Each image becomes one page.

**Library:** Apache PDFBox (`PDImageXObject`)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/image-to-pdf` |
| **Content-Type** | `multipart/form-data` |
| **Service Key** | `image-to-pdf` |
| **Free Trial** | 3/day |
| **Credits** | 2 |

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|:--------:|-------------|
| `files` | File[] | Yes | One or more image files (PNG, JPG, GIF, BMP, TIFF) |

### Example

```bash
curl -X POST http://localhost:8080/api/pdf/image-to-pdf \
  -H "Authorization: Bearer <token>" \
  -F "files=@photo1.jpg" \
  -F "files=@photo2.png"
```

### Response

```json
{
  "success": true,
  "message": "Images converted to PDF successfully",
  "data": {
    "file_name": "images_to_pdf_1710312000000.pdf",
    "download_url": "/api/files/download/images_to_pdf_1710312000000.pdf",
    "file_size_bytes": 345600,
    "page_count": 2,
    "processing_time": "180ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 12. PDF OCR

Extracts text from scanned/image-based PDF files using Optical Character Recognition.

**Library:** Tess4J (Tesseract wrapper) + Apache PDFBox (PDF rendering)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/pdf-ocr` |
| **Content-Type** | `multipart/form-data` |
| **Service Key** | `pdf-ocr` |
| **Free Trial** | 2/day |
| **Credits** | 5 |

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|:--------:|-------------|
| `file` | File | Yes | Scanned PDF file |

### Example

```bash
curl -X POST http://localhost:8080/api/pdf/pdf-ocr \
  -H "Authorization: Bearer <token>" \
  -F "file=@scanned_document.pdf"
```

### Response

```json
{
  "success": true,
  "message": "PDF OCR completed successfully",
  "data": {
    "extracted_text": "--- Page 1 ---\nThis is the text from page 1...",
    "page_count": 2,
    "word_count": 450,
    "metadata": {
      "source_file": "scanned_document.pdf",
      "total_pages": "2",
      "ocr_language": "eng"
    },
    "processing_time": "3200ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## 13. Image OCR

Extracts text from an image file (PNG, JPG, TIFF, BMP, GIF) using Optical Character Recognition.

**Library:** Tess4J (Tesseract wrapper)

| | |
|---|---|
| **Endpoint** | `POST /api/pdf/image-ocr` |
| **Content-Type** | `multipart/form-data` |
| **Service Key** | `image-ocr` |
| **Free Trial** | 2/day |
| **Credits** | 5 |

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|:--------:|-------------|
| `file` | File | Yes | Image file (PNG, JPG, TIFF, BMP, GIF) |

### Example

```bash
curl -X POST http://localhost:8080/api/pdf/image-ocr \
  -H "Authorization: Bearer <token>" \
  -F "file=@receipt.jpg"
```

### Response

```json
{
  "success": true,
  "message": "Image OCR completed successfully",
  "data": {
    "extracted_text": "ACME Store\n123 Main Street\nTotal: $45.99",
    "page_count": 1,
    "word_count": 8,
    "metadata": {
      "source_file": "receipt.jpg",
      "image_width": "1200",
      "image_height": "1600",
      "ocr_language": "eng"
    },
    "processing_time": "1500ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## Error Responses

### Common Error Codes

| HTTP Status | Error | Description |
|:-----------:|-------|-------------|
| 400 | Bad Request | Invalid file, missing parameters, wrong format |
| 401 | Unauthorized | Missing or invalid JWT token |
| 413 | Payload Too Large | File exceeds 50MB limit |
| 429 | Too Many Requests | Free trial daily limit exhausted |
| 500 | Internal Server Error | Unexpected processing failure |

### Error Response Format

```json
{
  "success": false,
  "message": "Failed to merge PDF files: All files must be PDF format",
  "data": null,
  "timestamp": "2026-03-13T10:00:00"
}
```

---

## OCR Setup

PDF OCR and Image OCR require **Tesseract** to be installed on the system.

### Installation

**macOS:**
```bash
brew install tesseract
```

**Ubuntu/Debian:**
```bash
sudo apt-get install tesseract-ocr
```

**Docker:**
```dockerfile
RUN apt-get update && apt-get install -y tesseract-ocr
```

### Configuration

In `application.yaml`:

```yaml
app:
  ocr:
    tessdata-path: ${TESSDATA_PATH:/usr/share/tesseract-ocr/4.00/tessdata}
    language: eng
```

### Additional Languages

To add more OCR languages (e.g. Hindi, Tamil):

```bash
# macOS
brew install tesseract-lang

# Ubuntu
sudo apt-get install tesseract-ocr-hin tesseract-ocr-tam
```

Then update the `language` config: `eng+hin+tam`

---

## File Locations

| Component | Path |
|-----------|------|
| Controller | `backend/src/main/java/com/dreamtusk/demo/controller/PdfController.java` |
| Free Trial Service | `backend/src/main/java/com/dreamtusk/demo/service/FreeTrialService.java` |
| 1. Generate PDF | `backend/src/main/java/com/dreamtusk/demo/service/GeneratePdfService.java` |
| 2. Parse & Extract | `backend/src/main/java/com/dreamtusk/demo/service/ParseExtractService.java` |
| 3. Merge PDF | `backend/src/main/java/com/dreamtusk/demo/service/PdfMergeService.java` |
| 4. Split PDF | `backend/src/main/java/com/dreamtusk/demo/service/PdfSplitService.java` |
| 5. Compress PDF | `backend/src/main/java/com/dreamtusk/demo/service/PdfCompressService.java` |
| 6-7. Lock/Unlock PDF | `backend/src/main/java/com/dreamtusk/demo/service/PdfEncryptionService.java` |
| 8. Add Watermark | `backend/src/main/java/com/dreamtusk/demo/service/PdfWatermarkService.java` |
| 9. Remove Watermark | `backend/src/main/java/com/dreamtusk/demo/service/WatermarkRemoveService.java` |
| 10. PDF to Image | `backend/src/main/java/com/dreamtusk/demo/service/PdfToImageService.java` |
| 11. Image to PDF | `backend/src/main/java/com/dreamtusk/demo/service/ImageToPdfService.java` |
| 12. PDF OCR | `backend/src/main/java/com/dreamtusk/demo/service/PdfOcrService.java` |
| 13. Image OCR | `backend/src/main/java/com/dreamtusk/demo/service/ImageOcrService.java` |
| Service Config | `backend/src/main/java/com/dreamtusk/demo/config/ServiceConfig.java` |
| Pricing Config | `backend/src/main/resources/application.yaml` (under `app.services`) |
