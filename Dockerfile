FROM nginx:alpine

# Copie des fichiers du projet dans le dossier par défaut de Nginx
COPY . /usr/share/nginx/html

# Exposition du port 80
EXPOSE 80

# Démarrage de Nginx
CMD ["nginx", "-g", "daemon off;"]
