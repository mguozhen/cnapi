# one-api gateway for Railway
# Uses upstream image from songquanpeng. Persistent SQLite at /data (mounted volume on Railway).
FROM justsong/one-api:latest

ENV TZ=UTC

# Railway sets $PORT — one-api defaults to 3000, override via --port
EXPOSE 3000

# Persistent /data volume is configured via Railway dashboard (not Dockerfile)
WORKDIR /data

# one-api reads SQL_DSN env var. Empty = SQLite at /data/one-api.db
# Other env vars (REDIS_CONN_STRING, SESSION_SECRET) optional
