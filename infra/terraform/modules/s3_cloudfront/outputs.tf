output "frontend_bucket_name" {
  description = "Frontend S3 Bucket Name"
  value       = aws_s3_bucket.frontend.id
}

output "frontend_bucket_arn" {
  description = "Frontend S3 Bucket ARN"
  value       = aws_s3_bucket.frontend.arn
}

output "assets_bucket_name" {
  description = "Business Assets S3 Bucket Name"
  value       = aws_s3_bucket.assets.id
}

output "assets_bucket_arn" {
  description = "Business Assets S3 Bucket ARN"
  value       = aws_s3_bucket.assets.arn
}

output "backup_bucket_name" {
  description = "Sensitive Backup S3 Bucket Name"
  value       = aws_s3_bucket.backup.id
}

output "backup_bucket_arn" {
  description = "Sensitive Backup S3 Bucket ARN"
  value       = aws_s3_bucket.backup.arn
}

output "cloudfront_distribution_id" {
  description = "CloudFront Distribution ID"
  value       = aws_cloudfront_distribution.frontend.id
}

output "cloudfront_domain_name" {
  description = "CloudFront Domain Name (HTTPS endpoint for UI)"
  value       = aws_cloudfront_distribution.frontend.domain_name
}
