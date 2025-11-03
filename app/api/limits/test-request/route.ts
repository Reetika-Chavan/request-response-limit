import { NextRequest, NextResponse } from 'next/server';

/**
 * Test endpoint to verify request header and body size limits
 * Expected limits:
 * - Headers: 10 KB
 * - Body: 128 KB
 */
export async function POST(request: NextRequest) {
  try {
    // Calculate headers size
    const headersSize = calculateHeadersSize(request.headers);
    const headersSizeKB = headersSize / 1024;
    const headersLimitBytes = 10 * 1024; // 10 KB

    // Calculate body size
    const body = await request.text();
    const bodySize = new Blob([body]).size;
    const bodySizeKB = bodySize / 1024;
    const bodyLimitBytes = 128 * 1024; // 128 KB

    // Check if headers limit is exceeded
    if (headersSize > headersLimitBytes) {
      return NextResponse.json(
        {
          success: false,
          error: 'Request headers size exceeds limit',
          message: `Request headers size (${parseFloat(headersSizeKB.toFixed(2))} KB) exceeds the limit of 10 KB`,
          requestHeaders: {
            bytes: headersSize,
            kilobytes: parseFloat(headersSizeKB.toFixed(2)),
            limit: '10 KB',
            withinLimit: false,
          },
          requestBody: {
            bytes: bodySize,
            kilobytes: parseFloat(bodySizeKB.toFixed(2)),
            limit: '128 KB',
            withinLimit: bodySize <= bodyLimitBytes,
          },
          timestamp: new Date().toISOString(),
        },
        { status: 413 }
      );
    }

    // Check if body limit is exceeded
    if (bodySize > bodyLimitBytes) {
      return NextResponse.json(
        {
          success: false,
          error: 'Request body size exceeds limit',
          message: `Request body size (${parseFloat(bodySizeKB.toFixed(2))} KB) exceeds the limit of 128 KB`,
          requestHeaders: {
            bytes: headersSize,
            kilobytes: parseFloat(headersSizeKB.toFixed(2)),
            limit: '10 KB',
            withinLimit: headersSize <= headersLimitBytes,
          },
          requestBody: {
            bytes: bodySize,
            kilobytes: parseFloat(bodySizeKB.toFixed(2)),
            limit: '128 KB',
            withinLimit: false,
          },
          timestamp: new Date().toISOString(),
        },
        { status: 413 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Request received successfully',
      requestHeaders: {
        bytes: headersSize,
        kilobytes: parseFloat(headersSizeKB.toFixed(2)),
        limit: '10 KB',
        withinLimit: true,
      },
      requestBody: {
        bytes: bodySize,
        kilobytes: parseFloat(bodySizeKB.toFixed(2)),
        limit: '128 KB',
        withinLimit: true,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to process request',
        message: 'Request size may exceed limit',
      },
      { status: 413 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST method to test request header and body size limits',
    limits: {
      headers: '10 KB',
      body: '128 KB',
    },
    endpoint: '/api/limits/test-request',
    usage: 'POST /api/limits/test-request with custom headers and/or body',
  });
}

/**
 * Calculate the total size of all request headers in bytes
 */
function calculateHeadersSize(headers: Headers): number {
  let totalSize = 0;
  headers.forEach((value, key) => {
    // Each header is formatted as "key: value\r\n"
    // Size includes key, colon, space, value, and CRLF
    totalSize += Buffer.byteLength(`${key}: ${value}\r\n`, 'utf8');
  });
  return totalSize;
}

