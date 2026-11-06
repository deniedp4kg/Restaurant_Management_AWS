resource "aws_budgets_budget" "monthly_cost" {
  name              = "${var.project_name}-budget-${var.environment}"
  budget_type       = "COST"
  limit_amount      = var.limit_amount
  limit_unit        = "USD"
  time_period_start = "2026-01-01_00:00"
  time_unit         = "MONTHLY"

  # Tài khoản Free Plan dùng credit: nếu tính cả credit thì chi phí ròng = 0 và cảnh báo không bao giờ kêu.
  # Tắt include_credit/include_refund để ngân sách đo mức tiêu dùng thật.
  cost_types {
    include_credit = false
    include_refund = false
  }

  # Alert 1: 50% ($5.00) Forecasted
  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 50
    threshold_type             = "PERCENTAGE"
    notification_type          = "FORECASTED"
    subscriber_email_addresses = length(var.alert_emails) > 0 ? var.alert_emails : null
    subscriber_sns_topic_arns  = var.sns_topic_arn != "" ? [var.sns_topic_arn] : null
  }

  # Alert 2: 80% ($8.00) Actual
  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 80
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = length(var.alert_emails) > 0 ? var.alert_emails : null
    subscriber_sns_topic_arns  = var.sns_topic_arn != "" ? [var.sns_topic_arn] : null
  }

  # Alert 3: 100% ($10.00) Actual Emergency
  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 100
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = length(var.alert_emails) > 0 ? var.alert_emails : null
    subscriber_sns_topic_arns  = var.sns_topic_arn != "" ? [var.sns_topic_arn] : null
  }
}
