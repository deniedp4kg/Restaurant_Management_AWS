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
