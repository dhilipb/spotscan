FROM node:18-alpine

# webpack 4 (Angular 10) needs the legacy OpenSSL provider on Node 17+
ENV NODE_OPTIONS=--openssl-legacy-provider
RUN corepack enable

WORKDIR /app

COPY package.json pnpm-lock.yaml /app/
RUN pnpm install --frozen-lockfile

COPY . /app

RUN pnpm run build:all

EXPOSE 3000

CMD [ "pnpm", "run", "start:built" ]
