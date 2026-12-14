# india.trusshealth.ai: the static site, served by nginx on Azure Container Apps.
#
# The India address lists in docker/geo/ are made by docker/build-geo.py and
# committed, so the build is offline and reproducible.
#
# Run with the BYPASS_KEY setting (an Azure secret): the container won't start without it.

# nginx 1.30 stable on Alpine. Rebuild monthly, and straight away after an nginx or
# Alpine security release, so the latest 1.30.x is pulled.
FROM nginx:1.30-alpine

# Config first, so an edit to a page does not invalidate these layers.
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY docker/geo/india-v4.conf docker/geo/india-v6.conf /etc/nginx/geo/
COPY --chmod=755 docker/bypass-key.sh /docker-entrypoint.d/05-bypass-key.sh

# Only the website: the default page and server config go, nothing else is copied in.
RUN rm -f /usr/share/nginx/html/* /etc/nginx/conf.d/default.conf
COPY index.html about.html news.html contact.html careers.html \
     404.html unavailable.html robots.txt sitemap.xml /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY images /usr/share/nginx/html/images

# Run unprivileged on 8080. Ports below 1024 would need root, and nothing here
# warrants it. Everything nginx must write to (pid file, temp paths, the bypass-key
# rule) lives under /var/cache/nginx and is owned by this user; the site files are
# left owned by root, so the running server can't change them.
RUN addgroup -g 1001 -S web \
 && adduser -S web -u 1001 -G web \
 && chown -R web:web /var/cache/nginx

USER web
EXPOSE 8080

# Validated AS THE RUN USER, after the USER switch: run as root it would pass a
# config the container then cannot start. A stand-in bypass rule is used for the
# check, then removed; the real one is written at start-up.
RUN echo 'map $arg_k $key_ok { default 0; }' > /var/cache/nginx/bypass-key.conf \
 && nginx -t \
 && rm /var/cache/nginx/bypass-key.conf

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
