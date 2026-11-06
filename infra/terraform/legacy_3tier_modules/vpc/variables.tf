variable "project_name" {
  type    = string
  default = "smart-kitchen"
}

variable "environment" {
  type    = string
  default = "dev"
}

variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "availability_zones" {
  type = list(string)
}

variable "enable_nat_gateway" {
  description = "Set to true to create a NAT Gateway. CAUTION: Costs ~$32/month. Keep false for dev ($10 budget)."
  type        = bool
  default     = false
}
