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

variable "enable_waf" {
  description = "Flag to enable/disable WAF WebACL to protect the $10 budget"
  type        = bool
  default     = false
}

variable "api_gateway_stage_arn" {
  description = "ARN of the API Gateway Stage to protect"
  type        = string
}

variable "rate_limit" {
  description = "Maximum requests allowed per 5 minutes per IP"
  type        = number
  default     = 100
}
