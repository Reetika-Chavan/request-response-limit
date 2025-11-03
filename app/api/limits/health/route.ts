import { NextResponse } from 'next/server';

/**
 * Health check endpoint
 */
export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    limits: {
      request: {
        headers: '10 KB',
        body: '128 KB',
      },
      response: {
        headers: '32 KB',
        body: '6 MB',
      },
    },
    endpoints: {
      testRequest: '/api/limits/test-request',
      testResponse: '/api/limits/test-response',
    },
  });
}

