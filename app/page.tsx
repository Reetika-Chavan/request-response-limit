'use client';

import { useState } from 'react';

export default function Home() {
  const [requestResult, setRequestResult] = useState<any>(null);
  const [responseResult, setResponseResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testRequest = async (sizeKB: number) => {
    setLoading(true);
    setRequestResult(null);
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
      setRequestResult(result);
    } catch (error: any) {
      setRequestResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testResponse = async (sizeMB: number) => {
    setLoading(true);
    setResponseResult(null);
    try {
      const response = await fetch(`/api/limits/test-response?size=${sizeMB}&unit=mb`);
      const result = await response.json();
      setResponseResult(result);
    } catch (error: any) {
      setResponseResult({ error: error.message });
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
          <li><strong>Request Limit:</strong> 128 KB (to be tested and confirmed)</li>
          <li><strong>Response Limit:</strong> 6 MB (to be tested and confirmed)</li>
          <li><strong>Clouds:</strong> AWS, Azure, GCP</li>
        </ul>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Request Testing */}
        <div className="border rounded-lg p-6">
          <h2 className="text-2xl font-semibold mb-4">Request Body Size Test</h2>
          <p className="text-sm text-gray-600 mb-4">Expected limit: 128 KB</p>
          
          <div className="space-y-2 mb-4">
            <button
              onClick={() => testRequest(10)}
              disabled={loading}
              className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              Test 10 KB
            </button>
            <button
              onClick={() => testRequest(100)}
              disabled={loading}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              Test 100 KB
            </button>
            <button
              onClick={() => testRequest(128)}
              disabled={loading}
              className="w-full px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50"
            >
              Test 128 KB (Limit)
            </button>
            <button
              onClick={() => testRequest(130)}
              disabled={loading}
              className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
            >
              Test 130 KB (Over Limit)
            </button>
          </div>

          {requestResult && (
            <div className="mt-4 p-4 bg-gray-100 rounded">
              <pre className="text-xs overflow-auto">
                {JSON.stringify(requestResult, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Response Testing */}
        <div className="border rounded-lg p-6">
          <h2 className="text-2xl font-semibold mb-4">Response Body Size Test</h2>
          <p className="text-sm text-gray-600 mb-4">Expected limit: 6 MB</p>
          
          <div className="space-y-2 mb-4">
            <button
              onClick={() => testResponse(1)}
              disabled={loading}
              className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              Test 1 MB
            </button>
            <button
              onClick={() => testResponse(3)}
              disabled={loading}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              Test 3 MB
            </button>
            <button
              onClick={() => testResponse(6)}
              disabled={loading}
              className="w-full px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50"
            >
              Test 6 MB (Limit)
            </button>
            <button
              onClick={() => testResponse(7)}
              disabled={loading}
              className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
            >
              Test 7 MB (Over Limit)
            </button>
          </div>

          {responseResult && (
            <div className="mt-4 p-4 bg-gray-100 rounded">
              <pre className="text-xs overflow-auto">
                {JSON.stringify(responseResult, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">API Endpoints</h3>
        <ul className="space-y-2 text-sm">
          <li><code className="bg-gray-200 px-2 py-1 rounded">GET /api/limits/health</code> - Health check</li>
          <li><code className="bg-gray-200 px-2 py-1 rounded">POST /api/limits/test-request</code> - Test request body size</li>
          <li><code className="bg-gray-200 px-2 py-1 rounded">GET /api/limits/test-response?size=X&unit=mb</code> - Test response body size</li>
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

