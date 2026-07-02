FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline

COPY src/ /app/src/
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jdk-alpine AS jre-build
RUN jlink \
  --add-modules java.base,java.compiler,java.desktop,java.instrument,java.logging,java.management,java.naming,java.net.http,java.prefs,java.rmi,java.scripting,java.security.jgss,java.security.sasl,jdk.crypto.ec,jdk.crypto.cryptoki,java.sql,java.sql.rowset,java.transaction.xa,java.xml,jdk.jfr,jdk.unsupported \
  --output /opt/jre \
  --strip-debug \
  --compress zip-6 \
  --no-man-pages \
  --no-header-files

FROM alpine:3.19 AS runtime

WORKDIR /app
COPY --from=jre-build /opt/jre /opt/jre
COPY --from=build /app/target/*.jar /app/esp-core.jar

ENV JAVA_HOME=/opt/jre
ENV PATH="$JAVA_HOME/bin:$PATH"
ENV profile=prd

ENTRYPOINT ["java", \
  "-XX:+UseG1GC", \
  "-XX:MaxRAMPercentage=75", \
  "-XX:+UseContainerSupport", \
  "-Djava.security.debug=ssl", \
  "-jar", \
  "-Dspring.profiles.active=${profile}", \
  "esp-core.jar"]