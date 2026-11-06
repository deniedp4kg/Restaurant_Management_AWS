resource "aws_secretsmanager_secret" "db_credentials" {
  name                    = "${var.project_name}-db-secret-${var.environment}"
  description             = "Database credentials for Smart Kitchen PostgreSQL"
  kms_key_id              = var.kms_key_arn
  recovery_window_in_days = 0 # Immediate deletion for dev teardown

  tags = {
    Name = "${var.project_name}-db-secret-${var.environment}"
  }
}

resource "aws_secretsmanager_secret_version" "db_credentials" {
  secret_id = aws_secretsmanager_secret.db_credentials.id
  secret_string = jsonencode({
    engine   = "postgres"
    host     = var.db_host
    port     = 5432
    username = var.db_username
    password = var.db_password
    dbname   = var.db_name
  })
}
