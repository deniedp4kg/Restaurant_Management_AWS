# ---------------------------------------------------------------------------------------------------------------------
# IAM ROLE & INSTANCE PROFILE (LEAST PRIVILEGE)
# ---------------------------------------------------------------------------------------------------------------------

data "aws_ami" "amazon_linux_2023" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-2023.*-arm64"] # or x86_64 depending on instance type
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

resource "aws_iam_role" "ec2_role" {
  name = "${var.project_name}-ec2-role-${var.environment}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ec2.amazonaws.com"
        }
      }
    ]
  })
}

# 1. AWS Systems Manager (SSM) - No port 22 open needed!
resource "aws_iam_role_policy_attachment" "ssm" {
  role       = aws_iam_role.ec2_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

# 2. CloudWatch Agent for logs & metrics
resource "aws_iam_role_policy_attachment" "cloudwatch" {
  role       = aws_iam_role.ec2_role.name
  policy_arn = "arn:aws:iam::aws:policy/CloudWatchAgentServerPolicy"
}

# 3. Least Privilege: Access Secrets Manager & KMS CMK
resource "aws_iam_policy" "secrets_access" {
  name        = "${var.project_name}-secrets-policy-${var.environment}"
  description = "Allows EC2 to read DB secret and decrypt with KMS"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "secretsmanager:GetSecretValue",
          "secretsmanager:DescribeSecret"
        ]
        Resource = var.secret_arn
      },
      {
        Effect = "Allow"
        Action = [
          "kms:Decrypt",
          "kms:DescribeKey"
        ]
        Resource = var.kms_key_arn
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "secrets" {
  role       = aws_iam_role.ec2_role.name
  policy_arn = aws_iam_policy.secrets_access.arn
}

resource "aws_iam_instance_profile" "main" {
  name = "${var.project_name}-ec2-profile-${var.environment}"
  role = aws_iam_role.ec2_role.name
}

# ---------------------------------------------------------------------------------------------------------------------
# EC2 INSTANCE (DOCKER & SPRING BOOT RUNTIME)
# ---------------------------------------------------------------------------------------------------------------------

resource "aws_instance" "app" {
  ami                    = data.aws_ami.amazon_linux_2023.id
  instance_type          = var.instance_type
  subnet_id              = var.subnet_id
  vpc_security_group_ids = [var.app_security_group_id]
  iam_instance_profile   = aws_iam_instance_profile.main.name

  monitoring = true # Detailed monitoring

  # CIS AWS Benchmark 5.3: Enforce IMDSv2
  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required" # Blocks SSRF attacks & credential dumping
    http_put_response_hop_limit = 2          # Supports Docker containers on host
  }

  root_block_device {
    volume_size           = 20
    volume_type           = "gp3"
    encrypted             = true
    kms_key_id            = var.kms_key_arn
    delete_on_termination = true
  }

  user_data = <<-EOF
              #!/bin/bash
              dnf update -y
              dnf install -y docker aws-cli
              systemctl enable --now docker
              usermod -aG docker ec2-user
              
              # Signal ready
              echo "Smart Kitchen EC2 Instance Initialized" > /var/log/provisioning.log
              EOF

  tags = {
    Name = "${var.project_name}-app-server-${var.environment}"
  }
}
