# Build stage
FROM maven:3.8.7-eclipse-temurin-8 AS build
WORKDIR /app
RUN git clone https://github.com/OHDSI/Athena.git .
# Build the application skipping tests to speed up the process
RUN mvn clean package -DskipTests

# Run stage
FROM eclipse-temurin:8-jre-focal
WORKDIR /app
COPY --from=build /app/target/athena-*.jar /app/athena.jar

# Configuration needs
ENV SPRING_PROFILES_ACTIVE=dev
ENV JAVA_OPTS="-Xmx2g"

EXPOSE 3010
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/athena.jar"]
