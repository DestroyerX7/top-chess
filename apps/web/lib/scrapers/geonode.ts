import axios from "axios";
import * as cheerio from "cheerio";

export async function geonodeFetch<T>(url: string): Promise<T> {
  const response = await axios.post<{ data: { html: string } }>(
    "https://scraper.geonode.io/v1/extract",
    {
      url,
      formats: ["html"], // "html" | "markdown"
      render_js: false, // true = headless browser (slower)
      processing_mode: "sync", // "sync" | "async"
      proxy: {
        type: "residential", // "residential" | "datacenter" | "mix"
      },
    },
    {
      headers: {
        "x-api-key": process.env.GEONODE_API_KEY!,
        "Content-Type": "application/json",
      },
    },
  );

  // From what I have seen response.data.data.html has switched between real html and json
  // JSON fields could have html entities in them, might need to fix in the future
  if (response.data.data.html.trim().startsWith("<")) {
    const $ = cheerio.load(response.data.data.html);
    const content = $("pre").text();

    return JSON.parse(content);
  } else {
    return JSON.parse(response.data.data.html);
  }
}
