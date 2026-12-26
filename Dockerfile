FROM node:22-alpine

RUN corepack enable

WORKDIR /app

COPY package.json pnpm-lock.yaml /app/
RUN pnpm install --frozen-lockfile

COPY . /app

RUN pnpm run build:all

EXPOSE 3000

CMD [ "pnpm", "run", "start:built" ]
