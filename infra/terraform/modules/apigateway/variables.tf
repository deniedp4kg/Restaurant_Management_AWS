variable "project_name" {
  description = "Project name prefix"
  type        = string
  default     = "securetable"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "dev"
}

variable "cognito_user_pool_arn" {
  description = "ARN of the Cognito User Pool for authorization"
  type        = string
}

variable "throttling_rate_limit" {
  description = "API Gateway steady-state request rate limit per second"
  type        = number
  default     = 50
}

variable "throttling_burst_limit" {
  description = "API Gateway maximum burst request limit"
  type        = number
  default     = 100
}

variable "cors_allow_origin" {
  description = "Origin được phép gọi API (ví dụ https://dxxxx.cloudfront.net). '*' chỉ nên dùng khi dev."
  type        = string
  default     = "*"
}

variable "enable_access_logs" {
  description = "Bật access log JSON cho stage API Gateway (CloudWatch Logs, có phí ingest nhỏ)"
  type        = bool
  default     = false
}

variable "log_retention_days" {
  description = "Số ngày giữ log (tránh log lưu vô hạn gây phí)"
  type        = number
  default     = 7
}
