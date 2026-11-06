# ---------------------------------------------------------------------------------------------------------------------
# SECURITY GROUPS (ZERO-TRUST & LEAST PRIVILEGE)
# ---------------------------------------------------------------------------------------------------------------------

# 1. ALB Security Group (Public Ingress)
resource "aws_security_group" "alb" {
  name        = "${var.project_name}-alb-sg-${var.environment}"
  description = "Controls traffic to Application Load Balancer"
  vpc_id      = var.vpc_id

  ingress {
    description = "Allow HTTP from internet"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "Allow HTTPS from internet"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    description = "Allow all outbound traffic"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-alb-sg-${var.environment}"
  }
}

# 2. Application Security Group (EC2 running Spring Boot on port 8080)
resource "aws_security_group" "app" {
  name        = "${var.project_name}-app-sg-${var.environment}"
  description = "Allows traffic only from ALB to Spring Boot port 8080"
  vpc_id      = var.vpc_id

  ingress {
    description     = "Allow HTTP 8080 only from ALB Security Group"
    from_port       = 8080
    to_port         = 8080
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }

  egress {
    description = "Allow all outbound traffic (for updates and AWS API calls)"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-app-sg-${var.environment}"
  }
}

# 3. Database Security Group (RDS PostgreSQL port 5432)
resource "aws_security_group" "db" {
  name        = "${var.project_name}-db-sg-${var.environment}"
  description = "Allows PostgreSQL traffic only from App Security Group"
  vpc_id      = var.vpc_id

  ingress {
    description     = "Allow PostgreSQL 5432 strictly from App Security Group"
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.app.id]
  }

  # Zero Egress: AWS SG is stateful. No outbound rule needed, strictly preventing data exfiltration.
  tags = {
    Name = "${var.project_name}-db-sg-${var.environment}"
  }
}

# 4. Restrict Default Security Group (CIS Benchmark 4.3 Compliance)
resource "aws_default_security_group" "default" {
  vpc_id = var.vpc_id

  # Leaving ingress and egress empty denies all traffic to/from default SG
  tags = {
    Name = "${var.project_name}-default-sg-restricted-${var.environment}"
  }
}
