FROM node:16-alpine
RUN apk add --no-cache libc6-compat

RUN mkdir /app
WORKDIR /app

COPY package.json ./
COPY yarn.lock ./
COPY .yarn ./
COPY .yarnrc.yml ./
RUN rm -rf .yarn/cache 
RUN chown -R node:node /app

USER node
RUN yarn set version stable && yarn install --immutable

COPY . .
RUN yarn build

EXPOSE 3000

CMD ["yarn", "start"]