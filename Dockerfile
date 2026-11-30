# syntax=docker/dockerfile:1.7

# ---- build stage ----
FROM oven/bun:1 AS build
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .

ARG EXPO_PUBLIC_API_URL
ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL
ENV CI=1
ENV EXPO_NO_TELEMETRY=1

RUN bunx --bun expo export -p web

# ---- serve stage ----
FROM caddy:2-alpine

COPY <<'EOF' /etc/caddy/Caddyfile
{
	auto_https off
	admin off
}

:80 {
	root * /srv
	encode zstd gzip

	@assets path /_expo/static/*
	header @assets Cache-Control "public, max-age=31536000, immutable"

	try_files {path} {path}.html {path}/index.html /index.html
	file_server
}
EOF

COPY --from=build /app/dist /srv

EXPOSE 80