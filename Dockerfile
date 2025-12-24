FROM node:22.8-alpine3.19

RUN apk add --no-cache git openssh

ENV TZ=Asia/Shanghai

# 启用 corepack 以使用 pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /usr/app

COPY . /usr/app

RUN pnpm install

CMD ["pnpm", "run", "start:prod"]

EXPOSE 80

LABEL maintainer="fengtengfei@huanqiu.com"
