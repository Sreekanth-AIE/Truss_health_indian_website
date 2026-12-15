# india.trusshealth.ai: the static site, served by nginx on Azure Container Apps.
#
# The India address lists in docker/geo/ are made by docker/build-geo.py and
# committed, so the build is offline and reproducible.

# nginx 1.30 stable on Alpine. Rebuild monthly, and straight away after an nginx or
# Alpine security release, so the latest 1.30.x is pulled.
FROM nginx:1.30-alpine

# Config first, so an edit to a page does not invalidate these layers.
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY docker/geo/india-v4.conf docker/geo/india-v6.conf /etc/nginx/geo/

# Only the website: the default page and server config go, nothing else is copied in.
RUN rm -f /usr/share/nginx/html/* /etc/nginx/conf.d/default.conf
COPY index.html about.html news.html blog.html contact.html careers.html \
     404.html unavailable.html robots.txt sitemap.xml /usr/share/nginx/html/
COPY blog /usr/share/nginx/html/blog
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY images /usr/share/nginx/html/images

# Run unprivileged on 8080. Ports below 1024 would need root, and nothing here
# warrants it. Everything nginx must write to (pid file, temp paths) lives under
# /var/cache/nginx and is owned by this user; the site files are left owned by
# root, so the running server can't change them.
RUN addgroup -g 1001 -S web \
 && adduser -S web -u 1001 -G web \
 && chown -R web:web /var/cache/nginx

USER web
EXPOSE 8080

# Validated AS THE RUN USER, after the USER switch: run as root it would pass a
# config the container then cannot start.
RUN nginx -t

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
