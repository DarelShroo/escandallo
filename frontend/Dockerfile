FROM nginx:alpine

# Copiar todo el proyecto (útil para producción o build inicial)
COPY . /usr/share/nginx/html

# Copiar configuración de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
