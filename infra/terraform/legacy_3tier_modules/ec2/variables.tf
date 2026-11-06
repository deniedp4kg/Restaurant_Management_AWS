variable "project_name" {
  type    = string
  default = "smart-kitchen"
}

variable "environment" {
  type    = string
  default = "dev"
}

variable "instance_type" {
  type    = string
  default = "t4g.micro"
}

variable "subnet_id" {
  type = string
}

variable "app_security_group_id" {
  type = string
}

variable "secret_arn" {
  type = string
}

variable "kms_key_arn" {
  type = string
}
