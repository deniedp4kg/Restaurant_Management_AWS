output "user_pool_id" {
  description = "Cognito User Pool ID"
  value       = aws_cognito_user_pool.main.id
}

output "user_pool_arn" {
  description = "Cognito User Pool ARN"
  value       = aws_cognito_user_pool.main.arn
}

output "user_pool_endpoint" {
  description = "Cognito User Pool Endpoint"
  value       = aws_cognito_user_pool.main.endpoint
}

output "web_client_id" {
  description = "Cognito Web App Client ID for Frontend React"
  value       = aws_cognito_user_pool_client.web.id
}

output "group_names" {
  description = "Danh sách tên nhóm Cognito (dùng cho @require_roles)"
  value       = sort(keys(aws_cognito_user_group.this))
}
