FROM node:20 as BUILD
WORKDIR /build

COPY package-lock.json package.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --prefer-offline --no-audit --no-fund
COPY . ./
RUN npm run build


FROM nginx:alpine as serve

COPY nginx/nginx.conf /etc/nginx/nginx.conf
COPY --from=BUILD /build/dist /usr/share/nginx/html


FROM serve as VALIDATE_NGINX
# Check Nginx config syntax
RUN /usr/sbin/nginx -t -c /etc/nginx/nginx.conf
