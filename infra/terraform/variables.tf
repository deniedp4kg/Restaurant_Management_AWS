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

  validation {
    condition     = length(var.alert_emails) > 0 && alltrue([for e in var.alert_emails : can(regex("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", e))])
    error_message = "alert_emails phải có ít nhất 1 email hợp lệ."
  }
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
  description = "WAF: số request tối đa mỗi IP trong 5 phút. Cả nhà hàng thường chung 1 IP công cộng nên không đặt quá thấp."
  type        = number
  default     = 1000

  validation {
    condition     = var.waf_rate_limit >= 10
    error_message = "AWS WAF yêu cầu rate limit tối thiểu là 10."
  }
}

# ---------------------------------------------------------------------------------------------------------------------
# Biến mới (review 2026-11-05)
# ---------------------------------------------------------------------------------------------------------------------
variable "user_groups" {
  description = "Nhóm Cognito = vai trò RBAC. Đề xuất 5 vai trò theo đặc tả nghiệp vụ (Khang)."
  type = map(object({
    description = string
    precedence  = number
  }))
  default = {
    ADMIN     = { description = "Chủ quán/Quản trị: toàn quyền, quản lý món & công thức, tài khoản nhân viên, đọc audit log", precedence = 1 }
    INVENTORY = { description = "Quản lý kho: nhập kho, kiểm kê, xem/sửa tồn và giá nguyên liệu", precedence = 2 }
    RECEPTION = { description = "Lễ tân/thu ngân: đặt bàn, mở/đóng bill, giảm giá (nếu có)", precedence = 3 }
    WAITER    = { description = "Phục vụ: gửi request món tới bếp, nhận thông báo món bị từ chối", precedence = 4 }
    KITCHEN   = { description = "Bếp: nhận/từ chối món (bắt buộc chọn nguyên liệu hết), bấm Đã phục vụ", precedence = 5 }
  }
}

variable "enable_cognito_threat_protection" {
  description = "Bật Cognito threat protection (tier PLUS, ~$0.02/MAU, không free tier). Mặc định tắt."
  type        = bool
  default     = false
}

variable "refresh_token_validity_days" {
  description = "Hiệu lực refresh token (ngày). 1 = đăng nhập lại mỗi ngày/ca, hợp với tablet dùng chung."
  type        = number
  default     = 1
}

variable "dynamodb_deletion_protection" {
  description = "Chống xoá bảng DynamoDB. Để false khi dev (nuke được); true khi demo."
  type        = bool
  default     = false
}

variable "cors_allow_origin" {
  description = "Origin được gọi API. Dev: '*'. Demo: https://<cloudfront_domain_name>."
  type        = string
  default     = "*"
}

variable "enable_api_access_logs" {
  description = "Bật access log JSON cho API Gateway (CloudWatch Logs)"
  type        = bool
  default     = false
}

variable "log_retention_days" {
  description = "Số ngày giữ CloudWatch Logs"
  type        = number
  default     = 7
}
