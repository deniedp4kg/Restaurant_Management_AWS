variable "project_name" {
  type    = string
  default = "securetable"
}

variable "environment" {
  type    = string
  default = "dev"
}

variable "limit_amount" {
  type    = string
  default = "10.0"
}

variable "alert_emails" {
  type    = list(string)
  default = []
}

variable "sns_topic_arn" {
  type        = string
  description = "Optional SNS topic ARN for budget alerts"
  default     = ""
}
