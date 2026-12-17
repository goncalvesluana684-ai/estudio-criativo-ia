export default async (request, context) => {
  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) return response;
  const html = await response.text();
  const style = "<style>#btn-toggle-bank-config,#bank-config-panel{display:none!important}</style>";
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(html.replace("</head>", style + "</head>"), {
    status: response.status,
    headers,
  });
};
