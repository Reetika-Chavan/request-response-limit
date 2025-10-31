import { NextRequest, NextResponse } from 'next/server';

/**
 * Test endpoint to verify request body size limits
 * Expected limit: 128 KB
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const bodySize = new Blob([body]).size;
    const bodySizeKB = bodySize / 1024;
    const limitBytes = 128 * 1024;

    // Check if limit is exceeded
    if (bodySize > limitBytes) {
      return NextResponse.json(
        {
          success: false,
          error: 'Request body size exceeds limit',
          message: `Request body size (${parseFloat(bodySizeKB.toFixed(2))} KB) exceeds the limit of 128 KB`,
          requestSize: {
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
      requestSize: {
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
        message: 'Request body size may exceed limit',
      },
      { status: 413 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST method to test request body size limits',
    expectedLimit: '128 KB',
    endpoint: '/api/limits/test-request',
  });
}

