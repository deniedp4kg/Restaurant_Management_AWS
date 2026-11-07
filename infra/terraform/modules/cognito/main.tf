# =====================================================================================================================
# AMAZON COGNITO USER POOL — SecureTable
# Thay đổi so với bản cũ (review 2026-11-05, chờ Thành duyệt):
#   1. mfa_configuration = "ON" (đặc tả nghiệp vụ: mọi tài khoản phải MFA; TOTP miễn phí).
#   2. Chỉ admin được tạo tài khoản (allow_admin_create_user_only) — chặn tự đăng ký bằng SignUp API.
#   3. Bỏ advanced_security_mode = "AUDIT" mặc định: tính năng threat protection đòi tier PLUS ($0.02/MAU,
#      không free tier). Bật lại bằng biến enable_threat_protection nếu nhóm muốn demo.
#   4. Bỏ ALLOW_USER_PASSWORD_AUTH (gửi mật khẩu thô tới Cognito); chỉ giữ SRP + refresh token.
#   5. Nhóm người dùng khai báo bằng biến user_groups (đề xuất 5 vai trò theo đặc tả của Khang).
# =====================================================================================================================

resource "aws_cognito_user_pool" "main" {
  name           = "${var.project_name}-users-${var.environment}"
  user_pool_tier = var.enable_threat_protection ? "PLUS" : "ESSENTIALS"

  password_policy {
    minimum_length                   = var.password_min_length
    require_lowercase                = true
    require_numbers                  = true
    require_symbols                  = true
    require_uppercase                = true
    temporary_password_validity_days = 7
  }

  # Chỉ quản trị viên (Admin) được tạo/sửa tài khoản nhân viên — đúng đặc tả mục IV.
  admin_create_user_config {
    allow_admin_create_user_only = true
  }

  auto_verified_attributes = ["email"]

  # MFA bắt buộc cho MỌI tài khoản, dùng ứng dụng TOTP (Google Authenticator, Microsoft Authenticator...).
  # Người dùng do admin tạo sẽ nhận challenge NEW_PASSWORD_REQUIRED rồi MFA_SETUP ở lần đăng nhập đầu
  # -> frontend (Nga) phải xử lý 2 challenge này.
  mfa_configuration = "ON"

  software_token_mfa_configuration {
    enabled = true
  }

  account_recovery_setting {
    recovery_mechanism {
      name     = "verified_email"
      priority = 1
    }
  }

  # Threat protection (trước đây là advanced security) chỉ bật khi chủ động chọn (cần tier PLUS, có phí).
  dynamic "user_pool_add_ons" {
    for_each = var.enable_threat_protection ? [1] : []
    content {
      advanced_security_mode = "AUDIT"
    }
  }

  tags = {
    Name        = "${var.project_name}-user-pool-${var.environment}"
    Environment = var.environment
  }
}

# Nhóm người dùng (RBAC). Tên nhóm xuất hiện trong claim cognito:groups và được rbac_decorator kiểm tra.
resource "aws_cognito_user_group" "this" {
  for_each = var.user_groups

  name         = each.key
  user_pool_id = aws_cognito_user_pool.main.id
  description  = each.value.description
  precedence   = each.value.precedence
}

# Web App Client cho React SPA (public client, không secret)
resource "aws_cognito_user_pool_client" "web" {
  name         = "${var.project_name}-web-client-${var.environment}"
  user_pool_id = aws_cognito_user_pool.main.id

  generate_secret = false

  # SRP: mật khẩu không bao giờ rời trình duyệt ở dạng thô.
  explicit_auth_flows = [
    "ALLOW_USER_SRP_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH"
  ]

  prevent_user_existence_errors = "ENABLED"
  enable_token_revocation       = true

  token_validity_units {
    access_token  = "hours"
    id_token      = "hours"
    refresh_token = "days"
  }

  access_token_validity  = 1
  id_token_validity      = 1
  refresh_token_validity = var.refresh_token_validity_days
}
