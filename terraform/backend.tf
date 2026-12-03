terraform {
  backend "s3" {
    bucket       = "todo-devops-terraform-state-788516091241-ap-south-1"
    key          = "terraform/state/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}
