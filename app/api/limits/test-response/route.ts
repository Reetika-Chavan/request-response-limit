import { NextRequest, NextResponse } from 'next/server';

/**
 * Test endpoint to verify response body size limits
 * Expected limit: 6 MB
 * 
 * Query params:
 * - size: Size in KB (default: 100 KB)
 * - unit: 'kb' or 'mb' (default: 'kb')
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sizeParam = searchParams.get('size') || '100';
    const unit = searchParams.get('unit') || 'kb';

    let sizeInBytes: number;
    if (unit.toLowerCase() === 'mb') {
      sizeInBytes = parseFloat(sizeParam) * 1024 * 1024;
    } else {
      sizeInBytes = parseFloat(sizeParam) * 1024;
    }

    // Validate size doesn't exceed 10MB (safety limit)
    const maxSize = 10 * 1024 * 1024;
    if (sizeInBytes > maxSize) {
      return NextResponse.json(
        {
          success: false,
          error: `Requested size exceeds safety limit of ${maxSize / 1024 / 1024} MB`,
        },
        { status: 400 }
      );
    }

    const limitBytes = 6 * 1024 * 1024; // 6 MB limit

    // Check if requested size exceeds limit before generating response
    if (sizeInBytes > limitBytes) {
      return NextResponse.json(
        {
          success: false,
          error: 'Response size exceeds limit',
          message: `Requested response size (${parseFloat((sizeInBytes / 1024 / 1024).toFixed(2))} MB) exceeds the limit of 6 MB`,
          responseSize: {
            bytes: sizeInBytes,
            kilobytes: parseFloat((sizeInBytes / 1024).toFixed(2)),
            megabytes: parseFloat((sizeInBytes / 1024 / 1024).toFixed(2)),
            limit: '6 MB',
            withinLimit: false,
          },
          timestamp: new Date().toISOString(),
        },
        { status: 413 }
      );
    }

    // Generate data of the requested size
    // Each character is 1 byte, so we need 'sizeInBytes' characters
    const data = 'x'.repeat(Math.floor(sizeInBytes));
    
    const responseSize = new Blob([data]).size;
    const responseSizeKB = responseSize / 1024;
    const responseSizeMB = responseSize / 1024 / 1024;

    return NextResponse.json({
      success: true,
      message: 'Response generated successfully',
      responseSize: {
        bytes: responseSize,
        kilobytes: parseFloat(responseSizeKB.toFixed(2)),
        megabytes: parseFloat(responseSizeMB.toFixed(2)),
        limit: '6 MB',
        withinLimit: true,
      },
      data: data, // The actual data payload
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to generate response',
      },
      { status: 500 }
    );
  }
}

export async function POST() {
  return NextResponse.json({
    message: 'Use GET method to test response body size limits',
    expectedLimit: '6 MB',
    endpoint: '/api/limits/test-response',
    usage: 'GET /api/limits/test-response?size=100&unit=kb',
    examples: [
      '?size=100&unit=kb - 100 KB response',
      '?size=1&unit=mb - 1 MB response',
      '?size=6&unit=mb - 6 MB response (limit test)',
    ],
  });
}

