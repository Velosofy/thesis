import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const dataset = request.nextUrl.searchParams.get("dataset");

    if (!dataset) {
      return NextResponse.json(
        { error: "Missing required query parameter: dataset" },
        { status: 400 },
      );
    }

    const backendUrl = new URL("http://localhost:8090/api/curated");
    backendUrl.searchParams.set("dataset", dataset);

    const response = await fetch(backendUrl.toString());

    if (!response.ok) {
      return NextResponse.json(
        { error: `Backend error: ${response.statusText}` },
        { status: response.status },
      );
    }

    const data = await response.json();

    // Convert timestamps from seconds to milliseconds for frontend
    const dataWithMilliseconds = Array.isArray(data)
      ? data.map((item: Record<string, unknown>) => ({
          ...item,
          timestamp: (item.timestamp as number) * 1000,
        }))
      : data;

    return NextResponse.json(dataWithMilliseconds, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  } catch (error) {
    console.error("Curated proxy error:", error);
    return NextResponse.json(
      { error: "Failed to fetch from backend" },
      { status: 500 },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
