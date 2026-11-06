package com.smartkitchen.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import software.amazon.awssdk.auth.credentials.DefaultCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.secretsmanager.SecretsManagerClient;
import software.amazon.awssdk.services.secretsmanager.model.GetSecretValueRequest;
import software.amazon.awssdk.services.secretsmanager.model.GetSecretValueResponse;

import javax.sql.DataSource;

/**
 * Cloud Security Integration: Fetches DB credentials from AWS Secrets Manager
 * at startup, eliminating any plaintext passwords in source code or properties.
 * Designed for Khang (Backend & Data Security) by Thành (DevSecOps Lead).
 */
@Configuration
public class AwsSecretsManagerConfig {

    private static final Logger log = LoggerFactory.getLogger(AwsSecretsManagerConfig.class);

    @Value("${aws.region:ap-southeast-1}")
    private String awsRegion;

    @Value("${aws.secretsmanager.db-secret-name:smart-kitchen-db-secret-dev}")
    private String secretName;

    @Value("${spring.datasource.hikari.maximum-pool-size:10}")
    private int maxPoolSize;

    @Bean
    @Primary
    public DataSource dataSource() {
        log.info("Fetching database credentials securely from AWS Secrets Manager: [{}]", secretName);

        try (SecretsManagerClient client = SecretsManagerClient.builder()
                .region(Region.of(awsRegion))
                .credentialsProvider(DefaultCredentialsProvider.create())
                .build()) {

            GetSecretValueRequest request = GetSecretValueRequest.builder()
                    .secretId(secretName)
                    .build();

            GetSecretValueResponse response = client.getSecretValue(request);
            String secretJson = response.secretString();

            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(secretJson);

            String host = root.path("host").asText();
            int port = root.path("port").asInt(5432);
            String dbname = root.path("dbname").asText("smart_kitchen");
            String username = root.path("username").asText();
            String password = root.path("password").asText();

            if (host.isBlank() || username.isBlank() || password.isBlank()) {
                throw new IllegalArgumentException("AWS Secret '" + secretName + "' is missing required database credentials (host, username, or password).");
            }

            String jdbcUrl = String.format("jdbc:postgresql://%s:%d/%s?sslmode=require", host, port, dbname);
            log.info("Configuring secure HikariCP DataSource connection to [{}]", host);

            HikariConfig config = new HikariConfig();
            config.setJdbcUrl(jdbcUrl);
            config.setUsername(username);
            config.setPassword(password);
            config.setMaximumPoolSize(maxPoolSize);
            config.setDriverClassName("org.postgresql.Driver");
            config.setConnectionTimeout(30000);
            config.setIdleTimeout(600000);
            config.setMaxLifetime(1800000);

            return new HikariDataSource(config);

        } catch (Exception e) {
            log.error("CRITICAL: Failed to retrieve database credentials from AWS Secrets Manager: {}", e.getMessage(), e);
            throw new IllegalStateException("Cannot bootstrap database without AWS Secrets Manager credentials", e);
        }
    }
}
