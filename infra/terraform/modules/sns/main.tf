# =================================================================================================
# AMAZON SNS MODULE: ALERTS & DAILY BUSINESS REPORTS
# =================================================================================================

data "aws_caller_identity" "current" {}

resource "aws_sns_topic" "alerts" {
  name = "${var.project_name}-alerts-${var.environment}"

  tags = {
    Name        = "${var.project_name}-alerts-${var.environment}"
    Environment = var.environment
    Component   = "Notification"
  }
}

# Policy allowing AWS Budgets and CloudWatch Alarms to publish to this topic
resource "aws_sns_topic_policy" "default" {
  arn = aws_sns_topic.alerts.arn

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "AllowAwsServicesFromThisAccountToPublish"
        Effect    = "Allow"
        Principal = { Service = ["budgets.amazonaws.com", "cloudwatch.amazonaws.com", "events.amazonaws.com"] }
        Action    = "sns:Publish"
        Resource  = aws_sns_topic.alerts.arn
        Condition = {
          StringEquals = { "aws:SourceAccount" = data.aws_caller_identity.current.account_id }
        }
      },
      {
        Sid       = "AllowAccountPrincipalsToPublish"
        Effect    = "Allow"
        Principal = { AWS = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:root" }
        Action    = "sns:Publish"
        Resource  = aws_sns_topic.alerts.arn
      }
    ]
  })
}

# Ghi chú: topic KHÔNG bật SSE vì AWS Budgets không publish được vào topic mã hoá bằng AWS managed key
# (muốn mã hoá phải dùng CMK, trái với Quyết định 6). Nội dung email chỉ là cảnh báo/báo cáo tổng hợp.

# Email Subscriptions for Alerts and Reports
resource "aws_sns_topic_subscription" "email_sub" {
  for_each  = toset(var.alert_emails)
  topic_arn = aws_sns_topic.alerts.arn
  protocol  = "email"
  endpoint  = each.value
}
