# Development environment for the docs site. See "Using Docker" in README.md.
FROM ruby:3.4.1-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends build-essential nodejs npm \
  && npm install --global yarn@1.22.22 \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY Gemfile Gemfile.lock ./
RUN bundle install

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

EXPOSE 4000
CMD ["ruby", "bin/bridgetown", "start", "--bind", "tcp://0.0.0.0:4000"]
