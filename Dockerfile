# Liefert public/ und die Dokumentation (MkDocs Material) unter /doku/ aus.
# Build-Kontext ist der übergeordnete Ordner (/volume1/docker/StagecraftSolutions), in dem
# neben diesem Repo das private Repo StageCraft-Doku liegt; siehe docker-compose.yml dort.
# Eingecheckt wird kein gebautes HTML.
FROM python:3.12-alpine AS doku
WORKDIR /src
COPY StageCraft-Doku/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY StageCraft-Doku/mkdocs.yml ./
COPY StageCraft-Doku/docs/ ./docs/
RUN printf '\nsite_url: https://stagecraft.solutions/doku/\n' >> mkdocs.yml \
 && mkdocs build --site-dir /out

FROM nginx:1.27-alpine
COPY Website/nginx.conf /etc/nginx/conf.d/default.conf
COPY Website/public/ /usr/share/nginx/html/
COPY --from=doku /out/ /usr/share/nginx/html/doku/
