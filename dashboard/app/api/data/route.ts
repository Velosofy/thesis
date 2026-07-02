import { NextRequest, NextResponse } from 'next/server';

// This API route acts as a proxy to bypass CORS issues
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    
    // Build the backend URL
    // Backend expects timestamps in seconds, we receive them in milliseconds
    const backendUrl = new URL('http://localhost:8090/api/data');
    if (start) backendUrl.searchParams.set('start', Math.floor(Number(start) / 1000).toString());
    if (end) backendUrl.searchParams.set('end', Math.floor(Number(end) / 1000).toString());
    
    // Fetch from the backend
    const response = await fetch(backendUrl.toString());
    
    if (!response.ok) {
      return NextResponse.json(
        { error: `Backend error: ${response.statusText}` },
        { status: response.status }
      );
    }
    
    const data = await response.json();
    
    // Convert timestamps from seconds to milliseconds for frontend
    const dataWithMilliseconds = Array.isArray(data) 
      ? data.map((item: any) => ({
          ...item,
          timestamp: item.timestamp * 1000 // Convert seconds to milliseconds
        }))
      : data;
    
    // Return the data with CORS headers
    return NextResponse.json(dataWithMilliseconds, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  } catch (error) {
    console.error('Proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch from backend' },
      { status: 500 }
    );
  }
}

// Handle preflight requests
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
