output "key_arn" {
  description = "The ARN of the KMS Key"
  value       = aws_kms_key.main.arn
}

output "key_id" {
  description = "The ID of the KMS Key"
  value       = aws_kms_key.main.key_id
}

output "alias_arn" {
  description = "The ARN of the KMS Alias"
  value       = aws_kms_alias.main.arn
}
