FROM maven:3.8.7-eclipse-temurin-8 AS build
WORKDIR /app
RUN git clone https://github.com/OHDSI/Athena.git .
RUN mkdir -p /root/.m2 \
    && echo '<settings xmlns="http://maven.apache.org/SETTINGS/1.2.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://maven.apache.org/SETTINGS/1.2.0 https://maven.apache.org/xsd/settings-1.2.0.xsd"><mirrors><mirror><id>central-https</id><mirrorOf>central</mirrorOf><name>Central HTTPS</name><url>https://repo.maven.apache.org/maven2/</url></mirror></mirrors></settings>' > /root/.m2/settings.xml
# Build the application skipping tests to speed up the process
RUN mvn clean package -DskipTests \
    && find target -maxdepth 1 -name "athena-*.jar" ! -name "*.original" -exec mv {} target/athena.jar \;

# Run stage
FROM eclipse-temurin:8-jre-focal
WORKDIR /app
COPY --from=build /app/target/athena.jar /app/athena.jar

# Configuration needs
ENV SPRING_PROFILES_ACTIVE=dev
ENV JAVA_OPTS="-Xmx2g"

EXPOSE 3010
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/athena.jar"]
