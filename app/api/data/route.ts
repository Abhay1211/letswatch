export async function GET() {
  try {
    const res = await fetch("https://tbcpl.lol/links.json", {
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error("Failed to fetch external API");
    }

    const data = await res.json();

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Failed to fetch data" }),
      { status: 500 }
    );
  }
}