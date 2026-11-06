output "secret_arn" {
  description = "The ARN of the DB Secret in Secrets Manager"
  value       = aws_secretsmanager_secret.db_credentials.arn
}

output "secret_name" {
  description = "The Name of the DB Secret"
  value       = aws_secretsmanager_secret.db_credentials.name
}
