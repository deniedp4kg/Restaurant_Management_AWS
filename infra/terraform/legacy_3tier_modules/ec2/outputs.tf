output "instance_id" {
  description = "The ID of the App EC2 instance"
  value       = aws_instance.app.id
}

output "instance_private_ip" {
  description = "The private IP of the App EC2 instance"
  value       = aws_instance.app.private_ip
}

output "instance_role_arn" {
  description = "The ARN of the EC2 IAM Role"
  value       = aws_iam_role.ec2_role.arn
}
