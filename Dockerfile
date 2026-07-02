# Kombinierter Build: Vite-Frontend wird in Spring Boot eingebettet → ein Container, eine URL.

# --- Stage 1: Frontend bauen ---
FROM node:22-alpine AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

# --- Stage 2: Backend bauen (Frontend-Dist als statische Ressourcen einbetten) ---
FROM eclipse-temurin:17-jdk AS backend
WORKDIR /app
COPY backend/ .
COPY --from=frontend /app/dist/ src/main/resources/static/
# gradlew kommt von Windows (CRLF) → Zeilenenden fixen, sonst crasht /bin/sh
RUN sed -i 's/\r$//' gradlew && chmod +x gradlew && ./gradlew bootJar --no-daemon

# --- Stage 3: Runtime ---
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=backend /app/build/libs/*.jar app.jar
# Koyeb Free Tier hat 512 MB RAM → JVM-Heap begrenzen
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60 -XX:MaxMetaspaceSize=128m"
# Koyeb setzt PORT (Standard 8000); application.yaml liest ${PORT:8081}
EXPOSE 8000
ENTRYPOINT ["java", "-jar", "app.jar"]
