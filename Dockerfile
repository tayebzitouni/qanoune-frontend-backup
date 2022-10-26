FROM node:16-alpine as builder
RUN apk add --no-cache libc6-compat

WORKDIR /app

RUN yarn set version stable

COPY package.json ./
COPY yarn.lock ./
COPY .yarn ./
COPY .yarnrc.yml ./
RUN yarn install --immutable

COPY . .
RUN yarn build

RUN chown -R node:node .

USER node
EXPOSE 3000

CMD ["yarn", "start"]