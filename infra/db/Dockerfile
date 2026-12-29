# PostgreSQL 16 with the pgvector extension pre-built.
# The official pgvector image already compiles the extension; init scripts below enable it
# and create the schema on first start (empty data directory only).
FROM pgvector/pgvector:pg16

COPY init/ /docker-entrypoint-initdb.d/
