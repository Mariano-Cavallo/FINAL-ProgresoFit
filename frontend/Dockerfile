FROM nginx:1.27-alpine

# PORT: puerto en el que escucha nginx (Render define el suyo).
# BACKEND_URL: dirección de la API, sin barra final.
ENV PORT=80 \
    BACKEND_URL=http://backend:3000 \
    NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY public/ /usr/share/nginx/html/
