FROM node:22-alpine

WORKDIR /app
COPY package.json proofofcite-mcp.mjs ./

USER node
ENTRYPOINT ["node", "/app/proofofcite-mcp.mjs"]
