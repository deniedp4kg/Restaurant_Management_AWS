variable "aws_region" {
  description = "AWS region for resources"
  type        = string
  default     = "ap-southeast-1"
}

variable "project_name" {
  description = "Project name prefix"
  type        = string
  default     = "securetable"
}

variable "environment" {
  description = "Environment name (dev, staging, prod)"
  type        = string
  default     = "dev"
}

variable "budget_limit_amount" {
  description = "Monthly budget limit in USD"
  type        = string
  default     = "10.0"
}

variable "alert_emails" {
  description = "List of email addresses to receive budget alerts"
  type        = list(string)
  default     = ["devsecops.securetable@example.com"]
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

variable "enable_waf" {
  description = "Toggle WAF WebACL to protect the $10 budget during development (enable for Pentest/Demo)"
  type        = bool
  default     = false
}

variable "waf_rate_limit" {
  description = "WAF IP rate limit per 5-minute evaluation window"
  type        = number
  default     = 100
}
