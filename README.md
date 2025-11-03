# Launch Headers - Request/Response Limits Testing

A Next.js project to test and confirm request and response body size limits across AWS, Azure, and GCP cloud platforms.

## Scope

Test and confirm the following limits across all three clouds:

- **Request Body Limit:** 128 KB (to be tested and confirmed)
- **Response Body Limit:** 6 MB (to be tested and confirmed)

## Project Structure

```
launch-headers/
├── app/
│   ├── api/limits/          # App Router API routes
│   │   ├── test-request/    # Test request body size
│   │   ├── test-response/   # Test response body size
│   │   └── health/          # Health check endpoint
│   ├── page.tsx             # Main testing UI
│   ├── layout.tsx           # Root layout
│   └── globals.css          # Global styles
├── pages/
│   └── api/limits/          # Pages Router API routes (alternative)
├── Postman_Collection.json  # Postman collection for testing
└── next.config.js           # Next.js configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### API Endpoints

#### Health Check
- **GET** `/api/limits/health`
- Returns server status and available endpoints

#### Test Request Body Size
- **POST** `/api/limits/test-request`
- Sends a request body and returns its size information
- Expected limit: 128 KB

Example:
```bash
curl -X POST http://localhost:3000/api/limits/test-request \
  -H "Content-Type: text/plain" \
  -d "$(python3 -c "print('x' * 128 * 1024)")"
```

#### Test Response Body Size
- **GET** `/api/limits/test-response?size={size}&unit={unit}`
- Generates a response of the specified size
- Expected limit: 6 MB
- Parameters:
  - `size`: Size value (default: 100)
  - `unit`: 'kb' or 'mb' (default: 'kb')

Examples:
```bash
# Test 1 MB response
curl "http://localhost:3000/api/limits/test-response?size=1&unit=mb"

# Test 6 MB response (limit)
curl "http://localhost:3000/api/limits/test-response?size=6&unit=mb"
```

## Testing with Postman

1. Import the `Postman_Collection.json` file into Postman

2. Update collection variables:
   - `baseUrl`: `http://localhost:3000` (local testing)
   - `awsUrl`: Your AWS deployment URL
   - `azureUrl`: Your Azure deployment URL
   - `gcpUrl`: Your GCP deployment URL

3. Run the collection requests:
   - **Health Check**: Verify endpoints are accessible
   - **Request Body Size Tests**: Test various request sizes (10KB, 100KB, 128KB, 130KB)
   - **Response Body Size Tests**: Test various response sizes (1MB, 3MB, 6MB, 7MB)

4. Test across all clouds:
   - Run tests against local deployment
   - Deploy to AWS and test
   - Deploy to Azure and test
   - Deploy to GCP and test

## Deployment

### AWS (Vercel/Amplify/Lambda)

```bash
npm run build
npm start
```

Update `next.config.js` if cloud-specific limits are needed.

### Azure (Azure Static Web Apps)

```bash
npm run build
```

Ensure Azure Functions configuration supports the body size limits.

### GCP (Cloud Run/App Engine)

```bash
npm run build
```

Configure GCP to handle the specified body size limits.

## Testing Checklist

### Request Body (128 KB Limit)
- [ ] 10 KB request - Should succeed
- [ ] 100 KB request - Should succeed
- [ ] 128 KB request - Should succeed (at limit)
- [ ] 130 KB request - Should fail or handle gracefully
- [ ] Test on AWS
- [ ] Test on Azure
- [ ] Test on GCP

### Response Body (6 MB Limit)
- [ ] 1 MB response - Should succeed
- [ ] 3 MB response - Should succeed
- [ ] 6 MB response - Should succeed (at limit)
- [ ] 7 MB response - Should fail or handle gracefully
- [ ] Test on AWS
- [ ] Test on Azure
- [ ] Test on GCP

## Notes

- The Next.js configuration sets `bodyParser.sizeLimit: '128kb'` for API routes
- Response limit is handled by Next.js `responseLimit: '6mb'` configuration
- Cloud-specific configurations may override these limits
- Always test actual deployments as local limits may differ from cloud limits

## Next Steps

1. Test request and response limits on all three clouds
2. Document actual limits found during testing
3. Confirm final values based on test results
4. Update configuration if limits need adjustment

# launch-headers

# request-response-limit
