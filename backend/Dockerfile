FROM eclipse-temurin:21-jdk-jammy AS build

WORKDIR /app

COPY .mvn .mvn
COPY mvnw pom.xml ./

RUN chmod +x mvnw

RUN ./mvnw -B dependency:go-offline

COPY src src

RUN ./mvnw -B clean package -DskipTests

FROM eclipse-temurin:21-jre-jammy AS runtime

WORKDIR /app

RUN groupadd --system novacrm && \
    useradd --system --gid novacrm novacrm

COPY --from=build --chown=novacrm:novacrm \
    /app/target/backend-0.0.1-SNAPSHOT.jar \
    /app/backend.jar

USER novacrm

ENV SPRING_PROFILES_ACTIVE=prod

EXPOSE 8082

ENTRYPOINT ["java", "-jar", "/app/backend.jar"]
