output "orders_table_name" {
  description = "Name of the Orders DynamoDB Table"
  value       = aws_dynamodb_table.orders.name
}

output "orders_table_arn" {
  description = "ARN of the Orders DynamoDB Table"
  value       = aws_dynamodb_table.orders.arn
}

output "menu_items_table_name" {
  description = "Name of the Menu Items DynamoDB Table"
  value       = aws_dynamodb_table.menu_items.name
}

output "menu_items_table_arn" {
  description = "ARN of the Menu Items DynamoDB Table"
  value       = aws_dynamodb_table.menu_items.arn
}

output "inventory_table_name" {
  description = "Name of the Inventory DynamoDB Table"
  value       = aws_dynamodb_table.inventory.name
}

output "inventory_table_arn" {
  description = "ARN of the Inventory DynamoDB Table"
  value       = aws_dynamodb_table.inventory.arn
}

output "daily_finance_table_name" {
  description = "Name of the Daily Finance DynamoDB Table"
  value       = aws_dynamodb_table.daily_finance.name
}

output "daily_finance_table_arn" {
  description = "ARN of the Daily Finance DynamoDB Table"
  value       = aws_dynamodb_table.daily_finance.arn
}

output "audit_logs_table_name" {
  description = "Name of the Audit Logs DynamoDB Table"
  value       = aws_dynamodb_table.audit_logs.name
}

output "audit_logs_table_arn" {
  description = "ARN of the Audit Logs DynamoDB Table"
  value       = aws_dynamodb_table.audit_logs.arn
}

output "all_table_arns" {
  description = "List of all DynamoDB Table ARNs for IAM Least-Privilege Policies"
  value = [
    aws_dynamodb_table.orders.arn,
    "${aws_dynamodb_table.orders.arn}/index/*",
    aws_dynamodb_table.menu_items.arn,
    aws_dynamodb_table.inventory.arn,
    aws_dynamodb_table.daily_finance.arn,
    aws_dynamodb_table.audit_logs.arn
  ]
}
