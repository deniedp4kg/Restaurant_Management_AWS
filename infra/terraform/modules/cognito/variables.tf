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

variable "user_groups" {
  description = "Cognito groups (RBAC roles). Key = tên nhóm xuất hiện trong claim cognito:groups."
  type = map(object({
    description = string
    precedence  = number
  }))
}

variable "enable_threat_protection" {
  description = "Bật Cognito threat protection (AUDIT). Yêu cầu tier PLUS, tính phí theo MAU, không có free tier."
  type        = bool
  default     = false
}

variable "password_min_length" {
  description = "Độ dài mật khẩu tối thiểu"
  type        = number
  default     = 10
}

variable "refresh_token_validity_days" {
  description = "Số ngày refresh token còn hiệu lực. 1 ngày = nhân viên đăng nhập lại (kèm TOTP) mỗi ca/ngày."
  type        = number
  default     = 1
}
