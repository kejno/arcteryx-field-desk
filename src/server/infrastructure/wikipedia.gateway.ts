import type { DestinationBrief } from '../../domain/index.ts';

export async function fetchDestinationBrief(topic: string): Promise<DestinationBrief> {
  const cleanTopic = topic.trim();
  if (!cleanTopic) {
    throw new Error('Destination topic is required.');
  }

  const headers = {
    Accept: 'application/json',
    'User-Agent': 'ArcteryxFieldDesk/1.0 (https://arcteryx-field-desk.example)',
  };

  const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    cleanTopic
  )}&srlimit=1&format=json`;

  const searchRes = await fetch(searchUrl, {
    headers,
    signal: AbortSignal.timeout(8000),
  });

  if (!searchRes.ok) {
    throw new Error(`Wikipedia search error (${searchRes.status})`);
  }

  const searchJson = (await searchRes.json()) as {
    query?: { search?: Array<{ title: string }> };
  };

  const resolvedTitle = searchJson.query?.search?.[0]?.title ?? cleanTopic;
  const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
    resolvedTitle.replace(/ /g, '_')
  )}`;

  const summaryRes = await fetch(summaryUrl, {
    headers,
    signal: AbortSignal.timeout(8000),
  });

  if (!summaryRes.ok) {
    throw new Error(`Wikipedia summary not found for "${cleanTopic}".`);
  }

  const summaryJson = (await summaryRes.json()) as {
    title: string;
    description?: string;
    extract?: string;
    content_urls?: { desktop?: { page?: string } };
    coordinates?: { lat: number; lon: number };
  };

  return {
    title: summaryJson.title,
    description: summaryJson.description ?? 'Geographic destination',
    extract: summaryJson.extract ?? 'No summary available.',
    pageUrl:
      summaryJson.content_urls?.desktop?.page ??
      `https://en.wikipedia.org/wiki/${encodeURIComponent(summaryJson.title)}`,
    coordinates: summaryJson.coordinates,
    source: 'Wikipedia REST API',
  };
}
