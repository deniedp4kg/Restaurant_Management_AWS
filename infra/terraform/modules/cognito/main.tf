resource "aws_cognito_user_pool" "main" {
  name = "${var.project_name}-users-${var.environment}"

  # Enforce strong CIS-compliant password policy
  password_policy {
    minimum_length                   = 8
    require_lowercase                = true
    require_numbers                  = true
    require_symbols                  = true
    require_uppercase                = true
    temporary_password_validity_days = 7
  }

  auto_verified_attributes = ["email"]

  mfa_configuration = "OPTIONAL"

  software_token_mfa_configuration {
    enabled = true
  }

  account_recovery_setting {
    recovery_mechanism {
      name     = "verified_email"
      priority = 1
    }
  }

  user_pool_add_ons {
    advanced_security_mode = "AUDIT"
  }

  tags = {
    Name        = "${var.project_name}-user-pool-${var.environment}"
    Environment = var.environment
  }
}

# 4 Core Business User Groups
resource "aws_cognito_user_group" "owner" {
  name         = "OWNER"
  user_pool_id = aws_cognito_user_pool.main.id
  description  = "Restaurant Owner with full financial, staff, and system audit access"
  precedence   = 1
}

resource "aws_cognito_user_group" "manager" {
  name         = "MANAGER"
  user_pool_id = aws_cognito_user_pool.main.id
  description  = "Restaurant Manager with inventory, shift finance, and menu management"
  precedence   = 2
}

resource "aws_cognito_user_group" "staff" {
  name         = "STAFF"
  user_pool_id = aws_cognito_user_pool.main.id
  description  = "Floor staff for table orders, billing, and menu browsing"
  precedence   = 3
}

resource "aws_cognito_user_group" "kitchen" {
  name         = "KITCHEN"
  user_pool_id = aws_cognito_user_pool.main.id
  description  = "Kitchen team for order cooking queue, status updates, and stock depletion"
  precedence   = 4
}

# Web App Client for Frontend React SPA (No Secret)
resource "aws_cognito_user_pool_client" "web" {
  name         = "${var.project_name}-web-client-${var.environment}"
  user_pool_id = aws_cognito_user_pool.main.id

  generate_secret = false

  explicit_auth_flows = [
    "ALLOW_USER_SRP_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH",
    "ALLOW_USER_PASSWORD_AUTH"
  ]

  prevent_user_existence_errors = "ENABLED"

  token_validity_units {
    access_token  = "hours"
    id_token      = "hours"
    refresh_token = "days"
  }

  access_token_validity  = 1
  id_token_validity      = 1
  refresh_token_validity = 30
}
