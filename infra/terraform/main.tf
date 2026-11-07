# =====================================================================================================================
# SECURETABLE: RESTAURANT MANAGEMENT SYSTEM ON AWS (SERVERLESS ARCHITECTURE)
# DevSecOps & Cloud Lead: Member 3
# Refactored for Zero-Cost, Least-Privilege & Separation of Concerns (AWS Well-Architected Framework)
# =====================================================================================================================

# 1. Amazon SNS Module (Alerts & Daily Business Reports Notification)
module "sns" {
  source       = "./modules/sns"
  project_name = var.project_name
  environment  = var.environment
  alert_emails = var.alert_emails
}

# 2. AWS Budgets Module ($10 monthly limit with 50%, 80%, 100% email & SNS alerts)
module "budgets" {
  source        = "./modules/budgets"
  project_name  = var.project_name
  environment   = var.environment
  limit_amount  = var.budget_limit_amount
  alert_emails  = var.alert_emails
  sns_topic_arn = module.sns.topic_arn
}

# 3. Amazon DynamoDB Module (5 Pay-Per-Request tables + GSI for Orders + AWS-Owned Encryption + PITR)
module "dynamodb" {
  source              = "./modules/dynamodb"
  project_name        = var.project_name
  environment         = var.environment
  deletion_protection = var.dynamodb_deletion_protection
}

# 4. Amazon Cognito Module (User Pool, MFA bắt buộc, chỉ admin tạo user, nhóm RBAC theo var.user_groups)
module "cognito" {
  source                      = "./modules/cognito"
  project_name                = var.project_name
  environment                 = var.environment
  user_groups                 = var.user_groups
  enable_threat_protection    = var.enable_cognito_threat_protection
  refresh_token_validity_days = var.refresh_token_validity_days
}

# 5. Amazon API Gateway Module (REST API with Cognito Authorizer, CORS, Throttling & Healthcheck)
module "apigateway" {
  source                 = "./modules/apigateway"
  project_name           = var.project_name
  environment            = var.environment
  cognito_user_pool_arn  = module.cognito.user_pool_arn
  throttling_rate_limit  = var.throttling_rate_limit
  throttling_burst_limit = var.throttling_burst_limit
  cors_allow_origin      = var.cors_allow_origin
  enable_access_logs     = var.enable_api_access_logs
  log_retention_days     = var.log_retention_days
}

# 6. S3 & CloudFront Module (Frontend App + Media Assets + Sensitive Backup with Glacier Lifecycle)
module "s3_cloudfront" {
  source       = "./modules/s3_cloudfront"
  project_name = var.project_name
  environment  = var.environment
}

# 7. AWS WAF v2 Module (WebACL with SQLi, CRS, Rate Limiting; controlled by enable_waf flag)
module "waf_v2" {
  source                = "./modules/waf_v2"
  project_name          = var.project_name
  environment           = var.environment
  enable_waf            = var.enable_waf
  api_gateway_stage_arn = module.apigateway.stage_arn
  rate_limit            = var.waf_rate_limit
}
