# ---------------------------------------------------------------------------------------------------------------------
# MULTI-STAGE DOCKERFILE FOR SPRING BOOT (SECURITY HARDENED & LIGHTWEIGHT)
# ---------------------------------------------------------------------------------------------------------------------

# Stage 1: Build Application
FROM maven:3.9-eclipse-temurin-17-alpine AS builder
WORKDIR /workspace
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

# Stage 2: Production Distroless/Alpine JRE (Least Privilege User)
FROM eclipse-temurin:17-jre-alpine AS runner
WORKDIR /app

# Add non-root application user for container security compliance
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy built JAR from builder
COPY --from=builder --chown=appuser:appgroup /workspace/target/*.jar app.jar

USER appuser

EXPOSE 8080

# Health check to ensure zero-downtime and early failure detection
HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 \
  CMD wget -qO- http://localhost:8080/actuator/health | grep -q '"status":"UP"' || exit 1

# Limit memory to 50% to prevent Linux OOM Killer on t4g.micro (1GB RAM)
ENTRYPOINT ["java", "-XX:+UseG1GC", "-XX:MaxRAMPercentage=50.0", "-XX:+ExitOnOutOfMemoryError", "-jar", "app.jar"]
