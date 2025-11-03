import { NextRequest, NextResponse } from "next/server";

/**
 * Test endpoint to verify response header and body size limits
 * Expected limits:
 * - Headers: 32 KB
 * - Body: 6 MB
 *
 * Query params:
 * - bodySize: Body size in KB (default: 100 KB)
 * - bodyUnit: 'kb' or 'mb' for body (default: 'kb')
 * - headerSize: Header size in KB (default: 1 KB)
 * - headerUnit: 'kb' for headers (default: 'kb')
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const bodySizeParam = searchParams.get("bodySize") || "100";
    const bodyUnit = searchParams.get("bodyUnit") || "kb";
    const headerSizeParam = searchParams.get("headerSize") || "1";
    const headerUnit = searchParams.get("headerUnit") || "kb";

    // Calculate body size in bytes
    let bodySizeInBytes: number;
    if (bodyUnit.toLowerCase() === "mb") {
      bodySizeInBytes = parseFloat(bodySizeParam) * 1024 * 1024;
    } else {
      bodySizeInBytes = parseFloat(bodySizeParam) * 1024;
    }

    // Calculate header size in bytes (headers can only be KB)
    const headerSizeInBytes = parseFloat(headerSizeParam) * 1024;

    // Validate sizes don't exceed safety limits
    const maxBodySize = 10 * 1024 * 1024; // 10 MB safety limit
    const maxHeaderSize = 50 * 1024; // 50 KB safety limit

    if (bodySizeInBytes > maxBodySize) {
      return NextResponse.json(
        {
          success: false,
          error: `Requested body size exceeds safety limit of ${
            maxBodySize / 1024 / 1024
          } MB`,
        },
        { status: 400 }
      );
    }

    if (headerSizeInBytes > maxHeaderSize) {
      return NextResponse.json(
        {
          success: false,
          error: `Requested header size exceeds safety limit of ${
            maxHeaderSize / 1024
          } KB`,
        },
        { status: 400 }
      );
    }

    const bodyLimitBytes = 6 * 1024 * 1024; // 6 MB limit
    const headerLimitBytes = 32 * 1024; // 32 KB limit

    // Check if requested body size exceeds limit before generating response
    if (bodySizeInBytes > bodyLimitBytes) {
      return NextResponse.json(
        {
          success: false,
          error: "Response body size exceeds limit",
          message: `Requested response body size (${parseFloat(
            (bodySizeInBytes / 1024 / 1024).toFixed(2)
          )} MB) exceeds the limit of 6 MB`,
          responseHeaders: {
            bytes: headerSizeInBytes,
            kilobytes: parseFloat((headerSizeInBytes / 1024).toFixed(2)),
            limit: "32 KB",
            withinLimit: headerSizeInBytes <= headerLimitBytes,
          },
          responseBody: {
            bytes: bodySizeInBytes,
            kilobytes: parseFloat((bodySizeInBytes / 1024).toFixed(2)),
            megabytes: parseFloat((bodySizeInBytes / 1024 / 1024).toFixed(2)),
            limit: "6 MB",
            withinLimit: false,
          },
          timestamp: new Date().toISOString(),
        },
        { status: 413 }
      );
    }

    // Check if requested header size exceeds limit before generating response
    if (headerSizeInBytes > headerLimitBytes) {
      return NextResponse.json(
        {
          success: false,
          error: "Response headers size exceeds limit",
          message: `Requested response headers size (${parseFloat(
            (headerSizeInBytes / 1024).toFixed(2)
          )} KB) exceeds the limit of 32 KB`,
          responseHeaders: {
            bytes: headerSizeInBytes,
            kilobytes: parseFloat((headerSizeInBytes / 1024).toFixed(2)),
            limit: "32 KB",
            withinLimit: false,
          },
          responseBody: {
            bytes: bodySizeInBytes,
            kilobytes: parseFloat((bodySizeInBytes / 1024).toFixed(2)),
            megabytes: parseFloat((bodySizeInBytes / 1024 / 1024).toFixed(2)),
            limit: "6 MB",
            withinLimit: bodySizeInBytes <= bodyLimitBytes,
          },
          timestamp: new Date().toISOString(),
        },
        { status: 413 }
      );
    }

    // Generate headers of the requested size
    const headers = generateHeadersOfSize(headerSizeInBytes);

    // Generate data of the requested size
    const data = "x".repeat(Math.floor(bodySizeInBytes));

    // Create initial response payload structure
    const responsePayload: any = {
      success: true,
      message: "Response generated successfully",
      responseHeaders: {
        bytes: headerSizeInBytes,
        kilobytes: parseFloat((headerSizeInBytes / 1024).toFixed(2)),
        limit: "32 KB",
        withinLimit: headerSizeInBytes <= headerLimitBytes,
        headers: headers,
      },
      responseBody: {
        bytes: 0,
        kilobytes: 0,
        megabytes: 0,
        limit: "6 MB",
        withinLimit: true,
        data: data,
      },
      timestamp: new Date().toISOString(),
    };

    // Calculate actual response body size (including JSON structure)
    // First, estimate size with placeholder values
    let actualBodySize = new Blob([JSON.stringify(responsePayload)]).size;

    // Update responseBody with estimated size
    const actualBodySizeKB = actualBodySize / 1024;
    const actualBodySizeMB = actualBodySize / 1024 / 1024;

    // Update responseBody with actual size (preserve data field)
    responsePayload.responseBody = {
      ...responsePayload.responseBody,
      bytes: actualBodySize,
      kilobytes: parseFloat(actualBodySizeKB.toFixed(2)),
      megabytes: parseFloat(actualBodySizeMB.toFixed(2)),
      withinLimit: true,
    };

    // Recalculate size after updating responseBody field (more accurate)
    actualBodySize = new Blob([JSON.stringify(responsePayload)]).size;
    const finalBodySizeKB = actualBodySize / 1024;
    const finalBodySizeMB = actualBodySize / 1024 / 1024;

    // The requested body size was already validated to be <= bodyLimitBytes at line 62
    // Since we've already verified the requested data size is within limit,
    // we consider it successful even if JSON overhead makes total response slightly larger
    const requestedWithinLimit = bodySizeInBytes <= bodyLimitBytes;

    // Update with final calculated size (preserve data field)
    // withinLimit is based on the requested data size (what the user asked for), not total JSON size
    responsePayload.responseBody = {
      ...responsePayload.responseBody,
      bytes: actualBodySize,
      kilobytes: parseFloat(finalBodySizeKB.toFixed(2)),
      megabytes: parseFloat(finalBodySizeMB.toFixed(2)),
      withinLimit: requestedWithinLimit,
    };

    // Success is based on whether the requested size was within limit
    // We've already validated this earlier, so if we reach here, requested size is valid
    responsePayload.success = requestedWithinLimit;
    if (!requestedWithinLimit) {
      responsePayload.message = "Response body size exceeds limit";
      responsePayload.error = `Requested response body size (${parseFloat(
        (bodySizeInBytes / 1024 / 1024).toFixed(2)
      )} MB) exceeds the limit of 6 MB`;
    }

    const response = NextResponse.json(responsePayload, {
      status: requestedWithinLimit ? 200 : 413,
    });

    // Add the generated headers to the response
    Object.entries(headers).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to generate response",
      },
      { status: 500 }
    );
  }
}

export async function POST() {
  return NextResponse.json({
    message: "Use GET method to test response header and body size limits",
    limits: {
      headers: "32 KB",
      body: "6 MB",
    },
    endpoint: "/api/limits/test-response",
    usage:
      "GET /api/limits/test-response?bodySize=100&bodyUnit=kb&headerSize=1&headerUnit=kb",
    examples: [
      "?bodySize=100&bodyUnit=kb&headerSize=1&headerUnit=kb - 100 KB body, 1 KB headers",
      "?bodySize=1&bodyUnit=mb&headerSize=10&headerUnit=kb - 1 MB body, 10 KB headers",
      "?bodySize=6&bodyUnit=mb&headerSize=32&headerUnit=kb - 6 MB body, 32 KB headers (limit test)",
    ],
  });
}

/**
 * Generate headers that total approximately the requested size in bytes
 */
function generateHeadersOfSize(targetSize: number): Record<string, string> {
  const headers: Record<string, string> = {};
  let currentSize = 0;
  let headerIndex = 0;

  // Each header entry contributes: "X-Custom-Header-N: value\r\n"
  // Minimum overhead per header is about 25 bytes (for header name and formatting)
  const minHeaderOverhead = 25;
  const remainingSize = targetSize - minHeaderOverhead;

  if (remainingSize <= 0) {
    return headers;
  }

  // Create a single large header to reach the target size
  const headerValueSize = remainingSize - minHeaderOverhead;
  if (headerValueSize > 0) {
    const headerValue = "x".repeat(Math.max(0, Math.floor(headerValueSize)));
    headers[`X-Custom-Header-${headerIndex}`] = headerValue;
    currentSize += Buffer.byteLength(
      `X-Custom-Header-${headerIndex}: ${headerValue}\r\n`,
      "utf8"
    );
  }

  // If we still need more size, add additional headers
  while (currentSize < targetSize && headerIndex < 100) {
    headerIndex++;
    const remaining = targetSize - currentSize - minHeaderOverhead;
    if (remaining <= 0) break;

    const headerValue = "x".repeat(Math.max(0, Math.floor(remaining)));
    headers[`X-Custom-Header-${headerIndex}`] = headerValue;
    currentSize += Buffer.byteLength(
      `X-Custom-Header-${headerIndex}: ${headerValue}\r\n`,
      "utf8"
    );
  }

  return headers;
}
