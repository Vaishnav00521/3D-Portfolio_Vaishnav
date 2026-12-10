# Base images are pinned by digest so a re-tagged image cannot change what gets built. Dependabot proposes updates.
FROM maven:3.10.0-eclipse-temurin-27@sha256:a83dca2f65c72ace081f55a63231adbd6d88741caa4fdc68f7d5c9e450d1070c AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
# The tests run as part of the image build: an image is never produced from code that fails them.
RUN mvn -q -B package

FROM eclipse-temurin:21-jre@sha256:deee19a121792ea973a52def16ed7c845f981a594df0d6a2720023b0d1ea256b
WORKDIR /app
# Pick up OS security patches that are newer than the pinned base image.
# DEBIAN_FRONTEND=noninteractive stops apt probing for a terminal (the long "debconf: unable to initialize frontend" blocks in build logs).
RUN export DEBIAN_FRONTEND=noninteractive \
    && apt-get update \
    && apt-get upgrade -y --no-install-recommends \
    && rm -rf /var/lib/apt/lists/* \
    && useradd -u 1001 -M -s /usr/sbin/nologin app
COPY --from=build /app/target/portfolio-api-*.jar app.jar
USER app
# Production refuses to start without DB_URL, API_SHARED_SECRET and a real ALLOWED_ORIGINS (see ProdStartupGuard).
# For a local container run, pass -e SPRING_PROFILES_ACTIVE=dev to use the in-memory database.
ENV SPRING_PROFILES_ACTIVE=prod
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8080/actuator/health | grep -q '"status":"UP"' || exit 1
ENTRYPOINT ["java", "-jar", "app.jar"]
