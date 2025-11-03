'use client';

import { useState } from 'react';

export default function Home() {
  const [requestBodyResult, setRequestBodyResult] = useState<any>(null);
  const [requestHeaderResult, setRequestHeaderResult] = useState<any>(null);
  const [responseBodyResult, setResponseBodyResult] = useState<any>(null);
  const [responseHeaderResult, setResponseHeaderResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testRequestBody = async (sizeKB: number) => {
    setLoading(true);
    setRequestBodyResult(null);
    try {
      const data = 'x'.repeat(sizeKB * 1024);
      const response = await fetch('/api/limits/test-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: data,
      });
      const result = await response.json();
      setRequestBodyResult(result);
    } catch (error: any) {
      setRequestBodyResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testRequestHeaders = async (sizeKB: number) => {
    setLoading(true);
    setRequestHeaderResult(null);
    try {
      // Calculate header overhead: Content-Type header + header name + formatting
      // Content-Type: text/plain\r\n ≈ 26 bytes
      // X-Test-Header-N: [value]\r\n ≈ 20 bytes overhead per header
      const targetSize = sizeKB * 1024;
      const contentTypeOverhead = 26; // Content-Type header
      const headerNameOverhead = 20; // "X-Test-Header-N: \r\n" overhead
      const availableForValue = targetSize - contentTypeOverhead - headerNameOverhead;
      
      // Create a single large header value to reach target size
      const headerValue = 'x'.repeat(Math.max(0, availableForValue));
      
      const response = await fetch('/api/limits/test-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain',
          'X-Test-Header': headerValue,
        },
        body: '',
      });
      const result = await response.json();
      setRequestHeaderResult(result);
    } catch (error: any) {
      setRequestHeaderResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testResponseBody = async (sizeMB: number) => {
    setLoading(true);
    setResponseBodyResult(null);
    try {
      const response = await fetch(`/api/limits/test-response?bodySize=${sizeMB}&bodyUnit=mb`);
      const result = await response.json();
      setResponseBodyResult(result);
    } catch (error: any) {
      setResponseBodyResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testResponseHeaders = async (sizeKB: number) => {
    setLoading(true);
    setResponseHeaderResult(null);
    try {
      const response = await fetch(`/api/limits/test-response?headerSize=${sizeKB}&headerUnit=kb&bodySize=1&bodyUnit=kb`);
      const result = await response.json();
      setResponseHeaderResult(result);
    } catch (error: any) {
      setResponseHeaderResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container mx-auto p-8 max-w-6xl">
      <h1 className="text-4xl font-bold mb-8">Launch Headers - Limits Testing</h1>
      
      <div className="mb-8 p-4 bg-blue-50 rounded-lg">
        <h2 className="text-xl font-semibold mb-2">Testing Scope</h2>
        <ul className="list-disc list-inside space-y-1">
          <li><strong>Request Headers Limit:</strong> 10 KB (to be tested and confirmed)</li>
          <li><strong>Request Body Limit:</strong> 128 KB (to be tested and confirmed)</li>
          <li><strong>Response Headers Limit:</strong> 32 KB (to be tested and confirmed)</li>
          <li><strong>Response Body Limit:</strong> 6 MB (to be tested and confirmed)</li>
          <li><strong>Clouds:</strong> AWS, Azure, GCP</li>
        </ul>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Request Testing */}
        <div className="space-y-6">
          {/* Request Body Testing */}
          <div className="border rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">Request Body Size Test</h2>
            <p className="text-sm text-gray-600 mb-4">Expected limit: 128 KB</p>
            
            <div className="space-y-2 mb-4">
              <button
                onClick={() => testRequestBody(10)}
                disabled={loading}
                className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
              >
                Test 10 KB
              </button>
              <button
                onClick={() => testRequestBody(100)}
                disabled={loading}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                Test 100 KB
              </button>
              <button
                onClick={() => testRequestBody(128)}
                disabled={loading}
                className="w-full px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50"
              >
                Test 128 KB (Limit)
              </button>
              <button
                onClick={() => testRequestBody(130)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 130 KB (Over Limit)
              </button>
              <button
                onClick={() => testRequestBody(150)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 150 KB (Over Limit)
              </button>
              <button
                onClick={() => testRequestBody(200)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 200 KB (Over Limit)
              </button>
            </div>

            {requestBodyResult && (
              <div className="mt-4 p-4 bg-gray-100 rounded">
                <pre className="text-xs overflow-auto">
                  {JSON.stringify(requestBodyResult, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Request Headers Testing */}
          <div className="border rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">Request Headers Size Test</h2>
            <p className="text-sm text-gray-600 mb-4">Expected limit: 10 KB</p>
            
            <div className="space-y-2 mb-4">
              <button
                onClick={() => testRequestHeaders(1)}
                disabled={loading}
                className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
              >
                Test 1 KB
              </button>
              <button
                onClick={() => testRequestHeaders(5)}
                disabled={loading}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                Test 5 KB
              </button>
              <button
                onClick={() => testRequestHeaders(10)}
                disabled={loading}
                className="w-full px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50"
              >
                Test 10 KB (Limit)
              </button>
              <button
                onClick={() => testRequestHeaders(12)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 12 KB (Over Limit)
              </button>
              <button
                onClick={() => testRequestHeaders(15)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 15 KB (Over Limit)
              </button>
              <button
                onClick={() => testRequestHeaders(20)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 20 KB (Over Limit)
              </button>
            </div>

            {requestHeaderResult && (
              <div className="mt-4 p-4 bg-gray-100 rounded">
                <pre className="text-xs overflow-auto">
                  {JSON.stringify(requestHeaderResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Response Testing */}
        <div className="space-y-6">
          {/* Response Body Testing */}
          <div className="border rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">Response Body Size Test</h2>
            <p className="text-sm text-gray-600 mb-4">Expected limit: 6 MB</p>
            
            <div className="space-y-2 mb-4">
              <button
                onClick={() => testResponseBody(1)}
                disabled={loading}
                className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
              >
                Test 1 MB
              </button>
              <button
                onClick={() => testResponseBody(3)}
                disabled={loading}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                Test 3 MB
              </button>
              <button
                onClick={() => testResponseBody(6)}
                disabled={loading}
                className="w-full px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50"
              >
                Test 6 MB (Limit)
              </button>
              <button
                onClick={() => testResponseBody(7)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 7 MB (Over Limit)
              </button>
              <button
                onClick={() => testResponseBody(8)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 8 MB (Over Limit)
              </button>
              <button
                onClick={() => testResponseBody(10)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 10 MB (Over Limit)
              </button>
            </div>

            {responseBodyResult && (
              <div className="mt-4 p-4 bg-gray-100 rounded">
                <pre className="text-xs overflow-auto">
                  {JSON.stringify(responseBodyResult, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Response Headers Testing */}
          <div className="border rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">Response Headers Size Test</h2>
            <p className="text-sm text-gray-600 mb-4">Expected limit: 32 KB</p>
            
            <div className="space-y-2 mb-4">
              <button
                onClick={() => testResponseHeaders(1)}
                disabled={loading}
                className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
              >
                Test 1 KB
              </button>
              <button
                onClick={() => testResponseHeaders(16)}
                disabled={loading}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                Test 16 KB
              </button>
              <button
                onClick={() => testResponseHeaders(32)}
                disabled={loading}
                className="w-full px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50"
              >
                Test 32 KB (Limit)
              </button>
              <button
                onClick={() => testResponseHeaders(35)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 35 KB (Over Limit)
              </button>
              <button
                onClick={() => testResponseHeaders(40)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 40 KB (Over Limit)
              </button>
              <button
                onClick={() => testResponseHeaders(50)}
                disabled={loading}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Test 50 KB (Over Limit)
              </button>
            </div>

            {responseHeaderResult && (
              <div className="mt-4 p-4 bg-gray-100 rounded">
                <pre className="text-xs overflow-auto">
                  {JSON.stringify(responseHeaderResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">API Endpoints</h3>
        <ul className="space-y-2 text-sm">
          <li><code className="bg-gray-200 px-2 py-1 rounded">GET /api/limits/health</code> - Health check</li>
          <li><code className="bg-gray-200 px-2 py-1 rounded">POST /api/limits/test-request</code> - Test request headers and body size</li>
          <li><code className="bg-gray-200 px-2 py-1 rounded">GET /api/limits/test-response?bodySize=X&bodyUnit=mb&headerSize=Y&headerUnit=kb</code> - Test response headers and body size</li>
        </ul>
      </div>

      <div className="mt-8 p-4 bg-yellow-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">Note</h3>
        <p className="text-sm">
          Use the Postman collection (<code>Postman_Collection.json</code>) to test these endpoints
          across AWS, Azure, and GCP deployments. Update the collection variables with your deployment URLs.
        </p>
      </div>
    </main>
  );
}

