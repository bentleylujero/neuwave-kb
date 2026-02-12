const fetch = require('node-fetch');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  const NOTION_API_KEY = process.env.NOTION_API_KEY;
  const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID;

  try {
    const response = await fetch(`https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${NOTION_API_KEY}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2022-06-28',
      },
      body: JSON.stringify({
        sorts: [{ property: 'Date Added', direction: 'descending' }],
      }),
    });

    if (!response.ok) {
      console.error('Notion API error:', response.status);
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({ error: 'Notion API error' }),
      };
    }

    const data = await response.json();

    const findings = data.results.map((page) => ({
      id: page.id,
      finding: page.properties['Finding']?.title?.[0]?.plain_text || 'Untitled',
      topics: page.properties['Topic']?.multi_select?.map((t) => t.name) || [],
      researcher: page.properties['Researcher']?.select?.name || 'Unknown',
      summary: page.properties['Summary']?.rich_text?.[0]?.plain_text || '',
      source: page.properties['Source / Citation']?.url || '',
      date: page.properties['Date Added']?.date?.start || '',
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(findings),
    };
  } catch (error) {
    console.error('Function error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to fetch from Notion' }),
    };
  }
};
