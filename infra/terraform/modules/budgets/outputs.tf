output "budget_id" {
  description = "The ID of the AWS Budget"
  value       = aws_budgets_budget.monthly_cost.id
}
