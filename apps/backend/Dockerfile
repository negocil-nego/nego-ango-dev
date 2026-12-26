# Compila com o JDK e corre só com o JRE, sem privilégios de root.
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN sh ./mvnw -q dependency:go-offline
COPY src src
RUN sh ./mvnw -q package -DskipTests

FROM eclipse-temurin:25-jre
WORKDIR /app
# O Render só deixa ler os Secret Files (/etc/secrets) a quem pertence ao grupo 1000.
RUN useradd --system --groups 1000 app
COPY --from=build /app/target/*.jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
