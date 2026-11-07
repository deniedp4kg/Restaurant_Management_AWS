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

variable "deletion_protection" {
  description = "Bật chống xoá bảng DynamoDB (nhớ tắt trước khi chạy nuke_and_teardown.ps1)"
  type        = bool
  default     = false
}
