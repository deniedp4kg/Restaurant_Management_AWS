# =====================================================================================================================
# KIỂM THỬ IaC KHÔNG CẦN TÀI KHOẢN AWS (mock provider) — chạy: terraform test   (Terraform >= 1.7)
#                                                              hoặc: tofu test  (OpenTofu >= 1.8)
# Mục đích: chặn hồi quy các thiết lập bảo mật/chi phí quan trọng trước khi deploy thật.
# =====================================================================================================================

mock_provider "aws" {
  mock_data "aws_caller_identity" {
    defaults = {
      account_id = "123456789012"
    }
  }

  # Giá trị giả nhưng đúng định dạng để vượt qua validation của provider
  mock_resource "aws_cognito_user_pool" {
    defaults = {
      id  = "ap-southeast-1_MockPool1"
      arn = "arn:aws:cognito-idp:ap-southeast-1:123456789012:userpool/ap-southeast-1_MockPool1"
    }
  }
  mock_resource "aws_api_gateway_stage" {
    defaults = {
      arn = "arn:aws:apigateway:ap-southeast-1::/restapis/mockapi/stages/dev"
    }
  }
  mock_resource "aws_wafv2_web_acl" {
    defaults = {
      arn = "arn:aws:wafv2:ap-southeast-1:123456789012:regional/webacl/mock/11111111-2222-3333-4444-555555555555"
    }
  }
  mock_resource "aws_sns_topic" {
    defaults = {
      arn = "arn:aws:sns:ap-southeast-1:123456789012:securetable-alerts-dev"
    }
  }
  mock_resource "aws_iam_role" {
    defaults = {
      arn = "arn:aws:iam::123456789012:role/mock"
    }
  }
  mock_resource "aws_cloudwatch_log_group" {
    defaults = {
      arn = "arn:aws:logs:ap-southeast-1:123456789012:log-group:mock"
    }
  }
}

mock_provider "random" {}

variables {
  alert_emails = ["thanh.test@gmail.com"]
}

# ---------------------------------------------------------------------------------------------------------------------
# 1. Cognito: MFA bắt buộc, chỉ admin tạo user, không bật tier trả phí, chỉ SRP
# ---------------------------------------------------------------------------------------------------------------------
run "cognito_security_baseline" {
  command = plan

  module {
    source = "./modules/cognito"
  }

  variables {
    user_groups = {
      ADMIN   = { description = "a", precedence = 1 }
      WAITER  = { description = "w", precedence = 4 }
      KITCHEN = { description = "k", precedence = 5 }
    }
  }

  assert {
    condition     = aws_cognito_user_pool.main.mfa_configuration == "ON"
    error_message = "MFA phải bắt buộc (ON) cho mọi tài khoản."
  }

  assert {
    condition     = aws_cognito_user_pool.main.admin_create_user_config[0].allow_admin_create_user_only == true
    error_message = "Chỉ admin được tạo tài khoản."
  }

  assert {
    condition     = aws_cognito_user_pool.main.user_pool_tier == "ESSENTIALS" && length(aws_cognito_user_pool.main.user_pool_add_ons) == 0
    error_message = "Mặc định không được bật threat protection/tier PLUS (tốn phí)."
  }

  assert {
    condition     = !contains(aws_cognito_user_pool_client.web.explicit_auth_flows, "ALLOW_USER_PASSWORD_AUTH")
    error_message = "Không cho phép USER_PASSWORD_AUTH (gửi mật khẩu thô)."
  }

  assert {
    condition     = length(aws_cognito_user_group.this) == 3
    error_message = "Số nhóm Cognito phải khớp biến user_groups."
  }
}

run "cognito_threat_protection_opt_in" {
  command = plan

  module {
    source = "./modules/cognito"
  }

  variables {
    user_groups              = { ADMIN = { description = "a", precedence = 1 } }
    enable_threat_protection = true
  }

  assert {
    condition     = aws_cognito_user_pool.main.user_pool_tier == "PLUS"
    error_message = "Bật threat protection thì phải chuyển tier PLUS."
  }
}

# ---------------------------------------------------------------------------------------------------------------------
# 2. DynamoDB: AWS owned key (không khai báo SSE), PITR bật, có thể nuke ở dev
# ---------------------------------------------------------------------------------------------------------------------
run "dynamodb_encryption_and_recovery" {
  command = plan

  module {
    source = "./modules/dynamodb"
  }

  assert {
    condition = alltrue([
      for t in [aws_dynamodb_table.orders, aws_dynamodb_table.menu_items, aws_dynamodb_table.inventory,
      aws_dynamodb_table.daily_finance, aws_dynamodb_table.audit_logs] : length(t.server_side_encryption) == 0
    ])
    error_message = "Bảng không được khai báo server_side_encryption (để dùng AWS owned key theo Quyết định 6)."
  }

  assert {
    condition = alltrue([
      for t in [aws_dynamodb_table.orders, aws_dynamodb_table.menu_items, aws_dynamodb_table.inventory,
      aws_dynamodb_table.daily_finance, aws_dynamodb_table.audit_logs] : t.point_in_time_recovery[0].enabled
    ])
    error_message = "PITR phải bật cho cả 5 bảng (rubric backup/restore)."
  }

  assert {
    condition     = aws_dynamodb_table.orders.deletion_protection_enabled == false
    error_message = "Dev mặc định tắt deletion protection để nuke được."
  }
}

# ---------------------------------------------------------------------------------------------------------------------
# 3. S3: lifecycle dọn version cũ, backup sang Glacier, mọi bucket ép TLS
# ---------------------------------------------------------------------------------------------------------------------
run "s3_lifecycle_and_tls" {
  # apply (gia lap bang mock, khong tao gi tren AWS): policy phu thuoc ARN bucket, chi biet sau apply
  command = apply

  module {
    source = "./modules/s3_cloudfront"
  }

  assert {
    condition     = anytrue([for t in aws_s3_bucket_lifecycle_configuration.backup.rule[0].transition : t.storage_class == "GLACIER" && t.days == 90])
    error_message = "Backup phải chuyển Glacier."
  }

  assert {
    condition     = anytrue([for n in aws_s3_bucket_lifecycle_configuration.backup.rule[0].noncurrent_version_expiration : n.noncurrent_days == 30])
    error_message = "Backup phải dọn noncurrent versions."
  }

  assert {
    condition     = length(aws_s3_bucket_lifecycle_configuration.assets.rule) == 1
    error_message = "Assets phải có lifecycle dọn version cũ."
  }

  assert {
    condition     = strcontains(aws_s3_bucket_policy.backup.policy, "aws:SecureTransport")
    error_message = "Bucket backup phải chặn truy cập không TLS."
  }

  assert {
    condition = alltrue([for k, v in {
      frontend = aws_s3_bucket_public_access_block.frontend, assets = aws_s3_bucket_public_access_block.assets,
      backup   = aws_s3_bucket_public_access_block.backup
    } : v.block_public_acls && v.block_public_policy && v.ignore_public_acls && v.restrict_public_buckets])
    error_message = "Cả 3 bucket phải bật đủ 4 cờ Block Public Access."
  }
}

# ---------------------------------------------------------------------------------------------------------------------
# 4. WAF: tắt mặc định (bảo vệ ngân sách), bật thì đủ 4 rule
# ---------------------------------------------------------------------------------------------------------------------
run "waf_off_by_default" {
  command = plan

  module {
    source = "./modules/waf_v2"
  }

  variables {
    api_gateway_stage_arn = "arn:aws:apigateway:ap-southeast-1::/restapis/abc123/stages/dev"
  }

  assert {
    condition     = length(aws_wafv2_web_acl.main) == 0
    error_message = "WAF phải tắt mặc định."
  }
}

run "waf_on_for_pentest" {
  command = plan

  module {
    source = "./modules/waf_v2"
  }

  variables {
    enable_waf            = true
    rate_limit            = 1000
    api_gateway_stage_arn = "arn:aws:apigateway:ap-southeast-1::/restapis/abc123/stages/dev"
  }

  assert {
    condition     = length(aws_wafv2_web_acl.main) == 1 && length(aws_wafv2_web_acl.main[0].rule) == 4
    error_message = "Bật WAF phải có 4 rule (KnownBadInputs, Common, SQLi, RateLimit)."
  }

  assert {
    condition     = aws_wafv2_web_acl.main[0].scope == "REGIONAL"
    error_message = "WAF gắn vào API Gateway phải là REGIONAL."
  }
}

# ---------------------------------------------------------------------------------------------------------------------
# 5. Budgets: đo chi phí thật, không để credit che cảnh báo
# ---------------------------------------------------------------------------------------------------------------------
run "budget_ignores_credits" {
  command = plan

  module {
    source = "./modules/budgets"
  }

  variables {
    alert_emails = ["thanh.test@gmail.com"]
  }

  assert {
    condition     = aws_budgets_budget.monthly_cost.cost_types[0].include_credit == false
    error_message = "Budget phải loại trừ credit."
  }

  assert {
    condition     = length(aws_budgets_budget.monthly_cost.notification) == 3
    error_message = "Phải có 3 ngưỡng cảnh báo 50/80/100%."
  }
}

# ---------------------------------------------------------------------------------------------------------------------
# 6. Toàn bộ stack + validation biến
# ---------------------------------------------------------------------------------------------------------------------
run "root_stack_plans" {
  command = plan

  assert {
    condition     = output.waf_status == "DISABLED (Protecting $10 Budget)"
    error_message = "Stack mặc định phải tắt WAF."
  }

  assert {
    condition     = length(output.cognito_groups) == 5
    error_message = "Mặc định đề xuất 5 vai trò."
  }
}

run "reject_bad_email" {
  command = plan

  variables {
    alert_emails = ["khong-phai-email"]
  }

  expect_failures = [var.alert_emails]
}

run "reject_too_low_waf_rate" {
  command = plan

  variables {
    waf_rate_limit = 5
  }

  expect_failures = [var.waf_rate_limit]
}
