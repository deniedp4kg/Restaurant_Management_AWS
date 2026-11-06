# ---------------------------------------------------------------------------------------------------------------------
# RDS POSTGRESQL (KMS ENCRYPTED & PRIVATE ISOLATED)
# ---------------------------------------------------------------------------------------------------------------------

resource "aws_db_instance" "main" {
  identifier        = "${var.project_name}-postgres-${var.environment}"
  engine            = "postgres"
  engine_version    = "16.3"
  instance_class    = var.db_instance_class
  allocated_storage = 20
  storage_type      = "gp3"

  db_name  = var.db_name
  username = var.db_username
  password = var.db_password
  port     = 5432

  # Security & Isolation
  db_subnet_group_name   = var.db_subnet_group_name
  vpc_security_group_ids = [var.db_security_group_id]
  publicly_accessible    = false

  # Encryption At-Rest with Customer Managed KMS Key
  storage_encrypted = true
  kms_key_id        = var.kms_key_arn

  # Backup & Disaster Recovery
  backup_retention_period    = 7
  backup_window              = "03:00-04:00"
  maintenance_window         = "Sun:04:30-Sun:05:30"
  auto_minor_version_upgrade = true
  skip_final_snapshot        = true
  deletion_protection        = false

  tags = {
    Name = "${var.project_name}-db-${var.environment}"
  }
}
