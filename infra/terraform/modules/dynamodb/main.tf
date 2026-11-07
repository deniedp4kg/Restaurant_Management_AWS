# =====================================================================================================================
# AMAZON DYNAMODB — 5 bảng on-demand (review 2026-11-05)
#  - Mã hoá: AWS owned key (mặc định, miễn phí) đúng Quyết định 6 / Phương án A.
#  - deletion_protection: tắt ở dev để script nuke xoá được; bật (true) khi demo/"prod".
# =====================================================================================================================

# 1. Orders Table with Global Secondary Index for real-time status queries
resource "aws_dynamodb_table" "orders" {
  name         = "${var.project_name}-orders-${var.environment}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "restaurant_id"
  range_key    = "order_id"

  attribute {
    name = "restaurant_id"
    type = "S"
  }

  attribute {
    name = "order_id"
    type = "S"
  }

  attribute {
    name = "status_created_at"
    type = "S"
  }

  # Global Secondary Index: Allows Kitchen and Cashier to query orders by status without Table Scan
  global_secondary_index {
    name            = "status_created_at_idx"
    hash_key        = "restaurant_id"
    range_key       = "status_created_at"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  # Không khai báo server_side_encryption => DynamoDB dùng AWS owned key (miễn phí, không gọi KMS).
  # (Bản cũ ghi enabled = true => thực chất là AWS managed key aws/dynamodb, khác với Quyết định 6.)
  deletion_protection_enabled = var.deletion_protection

  tags = {
    Name        = "${var.project_name}-orders-${var.environment}"
    Environment = var.environment
    Component   = "Database"
  }
}

# 2. Menu Items Table
resource "aws_dynamodb_table" "menu_items" {
  name         = "${var.project_name}-menu-items-${var.environment}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "restaurant_id"
  range_key    = "item_id"

  attribute {
    name = "restaurant_id"
    type = "S"
  }

  attribute {
    name = "item_id"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  # Không khai báo server_side_encryption => DynamoDB dùng AWS owned key (miễn phí, không gọi KMS).
  # (Bản cũ ghi enabled = true => thực chất là AWS managed key aws/dynamodb, khác với Quyết định 6.)
  deletion_protection_enabled = var.deletion_protection

  tags = {
    Name        = "${var.project_name}-menu-items-${var.environment}"
    Environment = var.environment
    Component   = "Database"
  }
}

# 3. Inventory Table
resource "aws_dynamodb_table" "inventory" {
  name         = "${var.project_name}-inventory-${var.environment}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "restaurant_id"
  range_key    = "ingredient_id"

  attribute {
    name = "restaurant_id"
    type = "S"
  }

  attribute {
    name = "ingredient_id"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  # Không khai báo server_side_encryption => DynamoDB dùng AWS owned key (miễn phí, không gọi KMS).
  # (Bản cũ ghi enabled = true => thực chất là AWS managed key aws/dynamodb, khác với Quyết định 6.)
  deletion_protection_enabled = var.deletion_protection

  tags = {
    Name        = "${var.project_name}-inventory-${var.environment}"
    Environment = var.environment
    Component   = "Database"
  }
}

# 4. Daily Finance Table
resource "aws_dynamodb_table" "daily_finance" {
  name         = "${var.project_name}-daily-finance-${var.environment}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "restaurant_id"
  range_key    = "date_txn_id"

  attribute {
    name = "restaurant_id"
    type = "S"
  }

  attribute {
    name = "date_txn_id"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  # Không khai báo server_side_encryption => DynamoDB dùng AWS owned key (miễn phí, không gọi KMS).
  # (Bản cũ ghi enabled = true => thực chất là AWS managed key aws/dynamodb, khác với Quyết định 6.)
  deletion_protection_enabled = var.deletion_protection

  tags = {
    Name        = "${var.project_name}-daily-finance-${var.environment}"
    Environment = var.environment
    Component   = "Database"
  }
}

# 5. Security Audit Logs Table (Immutable Audit Trail)
resource "aws_dynamodb_table" "audit_logs" {
  name         = "${var.project_name}-audit-logs-${var.environment}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "restaurant_id"
  range_key    = "timestamp_event_id"

  attribute {
    name = "restaurant_id"
    type = "S"
  }

  attribute {
    name = "timestamp_event_id"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  # Không khai báo server_side_encryption => DynamoDB dùng AWS owned key (miễn phí, không gọi KMS).
  # (Bản cũ ghi enabled = true => thực chất là AWS managed key aws/dynamodb, khác với Quyết định 6.)
  deletion_protection_enabled = var.deletion_protection

  tags = {
    Name        = "${var.project_name}-audit-logs-${var.environment}"
    Environment = var.environment
    Component   = "SecurityAudit"
  }
}
