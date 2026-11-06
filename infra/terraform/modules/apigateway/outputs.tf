output "rest_api_id" {
  description = "ID of the REST API"
  value       = aws_api_gateway_rest_api.main.id
}

output "rest_api_arn" {
  description = "ARN of the REST API"
  value       = aws_api_gateway_rest_api.main.arn
}

output "root_resource_id" {
  description = "Root resource ID of the REST API"
  value       = aws_api_gateway_rest_api.main.root_resource_id
}

output "authorizer_id" {
  description = "Cognito Authorizer ID"
  value       = aws_api_gateway_authorizer.cognito.id
}

output "stage_name" {
  description = "Stage name"
  value       = aws_api_gateway_stage.dev.stage_name
}

output "stage_arn" {
  description = "Stage ARN for WAF association"
  value       = aws_api_gateway_stage.dev.arn
}

output "invoke_url" {
  description = "Invoke URL for the REST API"
  value       = aws_api_gateway_stage.dev.invoke_url
}
