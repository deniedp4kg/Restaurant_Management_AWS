# =====================================================================================================================
# SECURETABLE: ARCHITECTURAL OUTPUTS FOR TEAM COLLABORATION
# =====================================================================================================================

output "aws_region" {
  description = "Deployed AWS Region"
  value       = var.aws_region
}

# 1. Database Outputs (Handover to Member 1 - Backend)
output "dynamodb_tables" {
  description = "DynamoDB table names for Lambda environment variables"
  value = {
    orders        = module.dynamodb.orders_table_name
    menu_items    = module.dynamodb.menu_items_table_name
    inventory     = module.dynamodb.inventory_table_name
    daily_finance = module.dynamodb.daily_finance_table_name
    audit_logs    = module.dynamodb.audit_logs_table_name
  }
}

output "dynamodb_table_arns" {
  description = "All DynamoDB ARNs for IAM policies"
  value       = module.dynamodb.all_table_arns
}

# 2. Authentication Outputs (Handover to Member 2 - Frontend)
output "cognito_user_pool_id" {
  description = "Cognito User Pool ID"
  value       = module.cognito.user_pool_id
}

output "cognito_web_client_id" {
  description = "Cognito Web Client ID for React SPA"
  value       = module.cognito.web_client_id
}

output "cognito_groups" {
  description = "Tên các nhóm Cognito dùng trong @require_roles"
  value       = module.cognito.group_names
}

output "cognito_user_pool_endpoint" {
  description = "Cognito User Pool Endpoint"
  value       = module.cognito.user_pool_endpoint
}

# 3. API Outputs (Handover to Member 1 & 2)
output "api_gateway_invoke_url" {
  description = "API Gateway Root Invoke URL"
  value       = module.apigateway.invoke_url
}

output "api_gateway_authorizer_id" {
  description = "Cognito Authorizer ID"
  value       = module.apigateway.authorizer_id
}

# 4. Storage & CDN Outputs (Separation of Concerns: Frontend, Media Assets, Backup)
output "frontend_s3_bucket" {
  description = "S3 Bucket Name for uploading React static assets"
  value       = module.s3_cloudfront.frontend_bucket_name
}

output "assets_s3_bucket" {
  description = "S3 Bucket Name for menu photos and logos"
  value       = module.s3_cloudfront.assets_bucket_name
}

output "backup_s3_bucket" {
  description = "S3 Bucket Name for sensitive audit logs and data exports (Glacier Lifecycle)"
  value       = module.s3_cloudfront.backup_bucket_name
}

output "cloudfront_distribution_id" {
  description = "CloudFront Distribution ID"
  value       = module.s3_cloudfront.cloudfront_distribution_id
}

output "cloudfront_domain_name" {
  description = "CloudFront HTTPS URL for SecureTable web application"
  value       = module.s3_cloudfront.cloudfront_domain_name
}

# 5. Notification & Alerting Outputs
output "sns_topic_arn" {
  description = "SNS Topic ARN for alerts and daily reports"
  value       = module.sns.topic_arn
}

output "sns_topic_name" {
  description = "SNS Topic Name"
  value       = module.sns.topic_name
}

output "budget_limit" {
  description = "Configured AWS Budget limit amount"
  value       = "$${var.budget_limit_amount} USD"
}

# 6. Security & WAF Outputs (Handover to Member 4 - AppSec)
output "waf_status" {
  description = "WAF activation status"
  value       = var.enable_waf ? "ENABLED (WAF Active)" : "DISABLED (Protecting $10 Budget)"
}

output "waf_web_acl_arn" {
  description = "WAF WebACL ARN"
  value       = module.waf_v2.web_acl_arn
}
