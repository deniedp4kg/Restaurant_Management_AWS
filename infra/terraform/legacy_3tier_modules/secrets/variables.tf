variable "project_name" {
  type    = string
  default = "smart-kitchen"
}

variable "environment" {
  type    = string
  default = "dev"
}

variable "kms_key_arn" {
  type = string
}

variable "db_host" {
  type = string
}

variable "db_username" {
  type    = string
  default = "kitchen_admin"
}

variable "db_password" {
  type      = string
  sensitive = true
}

variable "db_name" {
  type    = string
  default = "smart_kitchen"
}
