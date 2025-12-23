import { NextResponse } from 'next/server';

export async function GET() {
  const html = `<!doctype html>
  <html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Revibe API Docs</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@4/swagger-ui.css" />
    <style>
      /* Make Swagger UI lock icon and Authorize button red */
      .swagger-ui .auth-wrapper .authorize .btn.authorize,
      .swagger-ui .auth-wrapper .authorize .btn.authorize svg,
      .swagger-ui .auth-wrapper .authorize .locked svg,
      .swagger-ui .auth-wrapper .authorize .unlocked svg {
        color: #ef4444 !important;
        fill: #ef4444 !important;
        border-color: #ef4444 !important;
      }
      .swagger-ui .auth-wrapper .authorize .btn.authorize {
        background: #fff !important;
        color: #ef4444 !important;
        border: 2px solid #ef4444 !important;
      }
      .swagger-ui .auth-wrapper .authorize .btn.authorize:hover {
        background: #ef4444 !important;
        color: #fff !important;
      }
      body { background: #18181b !important; }
      .swagger-ui, .swagger-ui .topbar, .swagger-ui .info, .swagger-ui .scheme-container, .swagger-ui .opblock, .swagger-ui .opblock-tag-section, .swagger-ui .opblock-summary, .swagger-ui .opblock-description-wrapper, .swagger-ui .responses-inner, .swagger-ui .response, .swagger-ui .response-col_status, .swagger-ui .response-col_description, .swagger-ui .response-col_links, .swagger-ui .response-col_schema, .swagger-ui .response-col_headers, .swagger-ui .response-col_examples, .swagger-ui .response-col_response, .swagger-ui .response-col_response .response-col_description, .swagger-ui .response-col_response .response-col_schema, .swagger-ui .response-col_response .response-col_headers, .swagger-ui .response-col_response .response-col_examples, .swagger-ui .response-col_response .response-col_links, .swagger-ui .response-col_response .response-col_status {
        background: #18181b !important;
        color: #f4f4f5 !important;
      }
      .swagger-ui .opblock.opblock-post { background: #27272a !important; }
      .swagger-ui .opblock.opblock-get { background: #1e293b !important; }
      .swagger-ui .opblock.opblock-put { background: #334155 !important; }
      .swagger-ui .opblock.opblock-delete { background: #7f1d1d !important; }
      .swagger-ui .topbar { background: #18181b !important; border-bottom: 1px solid #27272a; }
      .swagger-ui .info .title { color: #f4f4f5 !important; }
      .swagger-ui .info .base-url { color: #a1a1aa !important; }
      .swagger-ui .scheme-container { background: #27272a !important; }
      .swagger-ui .opblock-summary-method { color: #f4f4f5 !important; }
      .swagger-ui .opblock-summary-path { color: #a1a1aa !important; }
      .swagger-ui .opblock-summary-description { color: #a1a1aa !important; }
      .swagger-ui .response-col_status { color: #f4f4f5 !important; }
      .swagger-ui .response-col_description { color: #a1a1aa !important; }
      .swagger-ui .response-col_schema { color: #a1a1aa !important; }
      .swagger-ui .response-col_headers { color: #a1a1aa !important; }
      .swagger-ui .response-col_examples { color: #a1a1aa !important; }
      .swagger-ui .response-col_links { color: #a1a1aa !important; }
      .swagger-ui .response-col_response { color: #a1a1aa !important; }
      .swagger-ui .response-col_response .response-col_description { color: #a1a1aa !important; }
      .swagger-ui .response-col_response .response-col_schema { color: #a1a1aa !important; }
      .swagger-ui .response-col_response .response-col_headers { color: #a1a1aa !important; }
      .swagger-ui .response-col_response .response-col_examples { color: #a1a1aa !important; }
      .swagger-ui .response-col_response .response-col_links { color: #a1a1aa !important; }
      .swagger-ui .response-col_response .response-col_status { color: #f4f4f5 !important; }
      .swagger-ui .btn { background: #27272a !important; color: #f4f4f5 !important; border: 1px solid #52525b !important; }
      .swagger-ui .btn:hover { background: #3f3f46 !important; }
      .swagger-ui .tab li { background: #27272a !important; color: #f4f4f5 !important; }
      .swagger-ui .tab li.active { background: #18181b !important; color: #f4f4f5 !important; }
      .swagger-ui .model-title { color: #f4f4f5 !important; }
      .swagger-ui .property.primitive { color: #a1a1aa !important; }
      .swagger-ui .parameter__name { color: #f4f4f5 !important; }
      .swagger-ui .parameter__type { color: #a1a1aa !important; }
      .swagger-ui .parameter__in { color: #a1a1aa !important; }
      .swagger-ui .parameter__deprecated { color: #fbbf24 !important; }
      .swagger-ui .markdown code, .swagger-ui pre { background: #27272a !important; color: #f4f4f5 !important; }
      /* Make all white/gray blocks dark */
      .swagger-ui .parameters, .swagger-ui .parameters-col_description, .swagger-ui .parameters-col_name, .swagger-ui .parameters-col_type, .swagger-ui .opblock-section-header, .swagger-ui .opblock-body, .swagger-ui .opblock-description-wrapper, .swagger-ui .opblock-title_normal, .swagger-ui .opblock-section {
        background: #23232b !important;
        color: #f4f4f5 !important;
      }
      .swagger-ui .request-body, .swagger-ui .response-col_description, .swagger-ui .response-col_schema, .swagger-ui .response-col_headers, .swagger-ui .response-col_examples, .swagger-ui .response-col_links, .swagger-ui .response-col_response, .swagger-ui .response {
        background: #23232b !important;
        color: #f4f4f5 !important;
      }
      .swagger-ui .opblock .opblock-summary {
        background: #23232b !important;
      }
      .swagger-ui .opblock .opblock-section-header {
        background: #23232b !important;
      }
      .swagger-ui .opblock .opblock-section {
        background: #23232b !important;
      }
      .swagger-ui .opblock .opblock-body {
        background: #23232b !important;
      }
      .swagger-ui .opblock .opblock-title_normal {
        background: #23232b !important;
      }
      .swagger-ui .opblock .parameters {
        background: #23232b !important;
      }
      .swagger-ui .opblock .request-body {
        background: #23232b !important;
      }
      .swagger-ui .opblock .responses-inner {
        background: #23232b !important;
      }
      .swagger-ui .opblock .response {
        background: #23232b !important;
      }
      .swagger-ui .opblock .response-col_status {
        background: #23232b !important;
      }
      .swagger-ui .opblock .response-col_description {
        background: #23232b !important;
      }
      .swagger-ui .opblock .response-col_schema {
        background: #23232b !important;
      }
      .swagger-ui .opblock .response-col_headers {
        background: #23232b !important;
      }
      .swagger-ui .opblock .response-col_examples {
        background: #23232b !important;
      }
      .swagger-ui .opblock .response-col_links {
        background: #23232b !important;
      }
      .swagger-ui .opblock .response-col_response {
        background: #23232b !important;
      }
      /* Make request body editor dark */
      .swagger-ui .opblock .body-param__text, /* textarea for request body */
      .swagger-ui .opblock .body-param__example, /* example block */
      .swagger-ui .opblock .body-param-content-type, /* content type selector */
      .swagger-ui .opblock .body-param-content-type__select, /* content type dropdown */
      .swagger-ui .opblock .body-param-content-type__field, /* content type field */
      .swagger-ui .opblock .body-param-content-type__field input,
      .swagger-ui .opblock .body-param__example textarea,
      .swagger-ui .opblock .body-param__text textarea,
      .swagger-ui .opblock .body-param__example pre,
      .swagger-ui .opblock .body-param__text pre,
      .swagger-ui .opblock .body-param__example code,
      .swagger-ui .opblock .body-param__text code,
      .swagger-ui .opblock .body-param__example .editor-wrapper,
      .swagger-ui .opblock .body-param__text .editor-wrapper,
      .swagger-ui .opblock .body-param__example .ace_editor,
      .swagger-ui .opblock .body-param__text .ace_editor {
        background: #080808ff !important;
        color: #f4f4f5 !important;
        border-color: #52525b !important;
      }
      .swagger-ui .opblock .body-param__example .ace_gutter,
      .swagger-ui .opblock .body-param__text .ace_gutter {
        background: #23232b !important;
        color: #a1a1aa !important;
      }
      /* Make tag headings (e.g., 'auth', 'user') white */
      .swagger-ui .opblock-tag-section .opblock-tag {
        color: #fff !important;
      }
      .swagger-ui .opblock-tag-section .opblock-tag.no-desc span {
        color: #fff !important;
      }
    </style>
    </style>
  </head>
  <body>
    <div id="swagger"></div>
    <script src="https://unpkg.com/swagger-ui-dist@4/swagger-ui-bundle.js"></script>
    <script>
      const ui = SwaggerUIBundle({
        url: '/api/docs/merge-swagger',
        dom_id: '#swagger'
      });
    </script>
  </body>
  </html>`;

  return new NextResponse(html, {
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
}
