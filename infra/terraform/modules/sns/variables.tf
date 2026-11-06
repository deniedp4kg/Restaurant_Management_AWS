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

variable "alert_emails" {
  description = "List of email addresses for SNS subscriptions"
  type        = list(string)
  default     = []
}
