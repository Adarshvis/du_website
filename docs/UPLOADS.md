# Upload size limits

A file uploaded in the admin (e.g. the home hero "Background Video") goes through three
limits. Each one must be at least as large as the one after it:

```
reverse proxy (nginx client_max_body_size)  >=  UPLOAD_HARD_LIMIT_MB  >=  Site Settings → Uploads
        e.g. 512m                                default 500               e.g. video 50 MB
```

| Layer | Where | What happens when it is exceeded |
|---|---|---|
| Reverse proxy | nginx / Apache / IIS on the server | HTML `413 Request Entity Too Large` from the proxy. The request never reaches the app, and the admin shows a generic error. |
| Hard ceiling | `UPLOAD_HARD_LIMIT_MB` env (default 500), applied in `src/payload.config.ts` (`upload.limits.fileSize`, `upload.requestSizeLimit`) | JSON 413 `File is larger than the server's maximum upload size of N MB.` |
| Editor limit | Site Settings → Uploads, enforced by the Media `beforeOperation` hook (`src/collections/Media.ts`) | JSON 413 `Video is X MB; the maximum is N MB ...` |

Without `upload` settings, Payload uses its built-in defaults: **20 MB per file** and 50 MB per
multipart request (`node_modules/payload/dist/uploads/fetchAPI-multipart/index.js`). Any file
over 20 MB then failed with `413 File size limit has been reached`, whatever the Media hook
allowed. `src/payload.config.ts` now raises both limits to `UPLOAD_HARD_LIMIT_MB`.

Admin uploads are sent as a normal `multipart/form-data` POST to `/api/media`, not through
Next.js server actions, so `serverActions.bodySizeLimit` does not apply. If a `middleware.ts` is
ever added, Next.js buffers request bodies for it and cuts them off at 10 MB. That is why
`next.config.mjs` sets `experimental.middlewareClientMaxBodySize` to the hard ceiling.

Uploaded files are held in memory while the request is parsed, so allow about 2× the largest
upload in RAM for the Node process.

## nginx

The beta host (betadu.demosamarthx.du.ac.in) currently has `client_max_body_size 100m`. It
accepted a 100 MiB request and returned 413 for 100 MiB + 1 byte. Uploads up to 100 MB pass, but
to match the 500 MB hard ceiling, set this in the `server` (or `location /`) block that proxies
to Next.js:

```nginx
client_max_body_size    512m;   # >= UPLOAD_HARD_LIMIT_MB
client_body_timeout     300s;   # max idle time between two reads from the browser
proxy_request_buffering off;    # stream the body to Node instead of spooling it to disk first
proxy_send_timeout      300s;
proxy_read_timeout      300s;   # time allowed for the app to respond after the upload
```

Then run `sudo nginx -t && sudo systemctl reload nginx`.

With `proxy_request_buffering off`, Node's own `server.requestTimeout` (300 s by default,
covering the whole request) applies to the client's upload time. That is enough for 500 MB at
about 15 Mbit/s or faster. On slower links, leave `proxy_request_buffering` on (the nginx
default). nginx then receives the whole file first and passes it to Node quickly, and only
`client_body_timeout` and `proxy_send_timeout` matter.

## Apache (mod_proxy)

```apache
LimitRequestBody 536870912      # 512 MB, 0 = unlimited
ProxyTimeout 300
Timeout 300
```

## IIS (ARR / URL Rewrite), web.config

```xml
<system.webServer>
  <security>
    <requestFiltering>
      <requestLimits maxAllowedContentLength="536870912" /> <!-- bytes -->
    </requestFiltering>
  </security>
</system.webServer>
```

Also raise the ARR proxy timeout: IIS Manager → server → Application Request Routing → Server
Proxy Settings → Time-out (seconds) = 300.

## Changing the limits

1. Editors: Site Settings → Uploads. The value is capped at `UPLOAD_HARD_LIMIT_MB`.
2. Hard ceiling: set `UPLOAD_HARD_LIMIT_MB` in `.env` and restart the app.
3. Proxy: keep `client_max_body_size` (or its Apache/IIS equivalent) at or above the hard
   ceiling.
