FROM node:24-alpine

WORKDIR /app
COPY package.json ./
COPY server ./server
COPY public ./public

VOLUME ["/app/data"]
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3456

EXPOSE 3456
CMD ["node", "--no-warnings", "server/index.ts"]
