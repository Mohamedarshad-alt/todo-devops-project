# Terraform Infrastructure Operations

## 1. Overview

Terraform provisions and manages the AWS infrastructure for the Todo DevOps application.

- Cloud provider: AWS
- Region: ap-south-1
- Operating system: Ubuntu 24.04 LTS
- EC2 instance type: t3.small
- Remote state: Amazon S3
- State encryption: AES256
- State versioning: Enabled
- State locking: S3 lockfile

## 2. Initialize Terraform

Run from the Terraform directory:

```bash
cd terraform
terraform init
```

## 3. Validate configuration

```bash
terraform fmt -check
terraform validate
```

## 4. Review infrastructure changes

```bash
terraform plan
```

Review the plan before making infrastructure changes.

## 5. Apply infrastructure changes

```bash
terraform apply
```

Review and approve the proposed changes before applying them.

## 6. View provisioned resources

```bash
terraform state list
terraform output
```

## 7. Update infrastructure

1. Modify the relevant Terraform configuration.
2. Run `terraform fmt`.
3. Run `terraform validate`.
4. Run `terraform plan`.
5. Review and approve the changes with `terraform apply`.

## 8. Remote state management

Terraform state is stored in the dedicated S3 bucket:

`todo-devops-terraform-state-788516091241-ap-south-1`

State key:

`terraform/state/terraform.tfstate`

The backend uses encryption, bucket versioning, public-access blocking and S3 native state locking.

Never manually edit or delete the remote state file.

## 9. Destroy infrastructure

Only when intentionally decommissioning the project:

```bash
terraform plan -destroy
terraform destroy
```

Review the destruction plan carefully before approval. Back up application data before destroying infrastructure.

## 10. Security precautions

- Never commit Terraform state files or `terraform.tfvars`.
- Never commit private SSH keys or AWS credentials.
- Keep SSH access restricted to the required trusted IP address.
- Protect access to the S3 state bucket through IAM permissions.
- Keep the Terraform lockfile committed to Git.
- Preserve state backups during backend migrations.