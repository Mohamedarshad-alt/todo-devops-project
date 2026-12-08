# Todo DevOps Project

An end-to-end DevOps project that deploys a containerized Todo CRUD application on AWS EC2 using Infrastructure as Code, configuration management, CI/CD automation, security scanning, automated deployment, rollback, and HTTPS.

## 1. Project Architecture

**Deployment flow:**

1. Developer pushes code to GitHub.
2. GitHub Actions runs backend tests and dependency security audit.
3. Docker image is built.
4. Trivy scans the image for vulnerabilities.
5. Successful images are published to GitHub Container Registry (GHCR).
6. GitHub Actions authenticates with AWS using OIDC.
7. AWS Systems Manager sends the deployment command to EC2.
8. The deployment script updates the application and verifies its health.
9. If deployment fails, automatic rollback restores the previous working version.
10. Nginx provides HTTPS access and forwards requests to the application.

## 2. Technology Stack

| Category | Technology |
|---|---|
| Application | Node.js, Express.js |
| Database | SQLite |
| Frontend | HTML, CSS, JavaScript |
| Containerization | Docker, Docker Compose |
| Cloud | AWS |
| Infrastructure as Code | Terraform |
| Configuration Management | Ansible |
| CI/CD | GitHub Actions |
| Container Registry | GitHub Container Registry |
| Security Scanning | npm audit, Trivy |
| Deployment | AWS Systems Manager |
| Authentication | GitHub OIDC |
| Web Server / Reverse Proxy | Nginx |
| HTTPS | OpenSSL self-signed certificate |

## 3. AWS Infrastructure

- Region: ap-south-1
- Operating system: Ubuntu 24.04 LTS
- EC2 instance: t3.small
- Infrastructure provisioned using Terraform.
- Terraform state stored remotely in Amazon S3.
- S3 state encryption and versioning enabled.
- S3 native state locking enabled.
- EC2 management through AWS Systems Manager.

### Network Security

| Port | Purpose |
|---|---|
| 80 | HTTP, redirected to HTTPS |
| 443 | HTTPS |
| 22 | Restricted SSH administration |
| 3000 | Application port, accessible locally only |

## 4. CI/CD Pipeline

GitHub Actions automates the following stages:

- Dependency installation.
- npm security audit.
- Automated backend tests.
- Docker image build.
- Trivy vulnerability scanning.
- Image tagging and publishing to GHCR.
- AWS authentication through OIDC.
- EC2 deployment through Systems Manager.
- Deployment status verification.

## 5. Deployment and Rollback

The deployment script:

- Validates application version tags.
- Pulls the requested Docker image.
- Updates the application using Docker Compose.
- Checks application health.
- Restores the previous image version if deployment fails.

An isolated rollback test was performed using a deliberately failing test image. The deployment script detected the failed health check and restored the previous working version.

Application data is stored in a persistent Docker named volume.

## 6. HTTPS Configuration

Nginx acts as the reverse proxy.

- HTTP requests on port 80 are redirected to HTTPS.
- HTTPS listens on port 443.
- TLS 1.2 and TLS 1.3 are configured.
- The application runs internally on 127.0.0.1:3000.
- A self-signed certificate was generated using OpenSSL for this lab environment.

**Note:** The self-signed certificate is intended for demonstration and testing. Production deployments should use a trusted certificate authority and a domain name.

## 7. Application Health Check

Endpoint:

`https://YOUR_EC2_PUBLIC_IP/health`

Expected response:

- Application status: healthy
- Application: Todo Application
- Database: connected

Because the lab uses a self-signed certificate, curl tests require `-k`:

```bash
curl -k https://YOUR_EC2_PUBLIC_IP/health
```

## 8. Repository Structure

```text
todo-devops-project/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── docs/
│   └── terraform-operations.md
├── frontend/
├── scripts/
│   └── deploy.sh
├── terraform/
├── docker-compose.yml
└── README.md
```

## 9. Key DevOps Practices Demonstrated

- Infrastructure as Code.
- Configuration management.
- Containerization.
- Automated CI/CD.
- Dependency and container vulnerability scanning.
- Secure GitHub-to-AWS authentication using OIDC.
- AWS Systems Manager-based deployment.
- Automated health checks.
- Deployment rollback.
- Persistent application storage.
- HTTPS and reverse proxy configuration.
- Remote Terraform state management.

## 10. Future Improvements

- Configure a custom domain.
- Replace the self-signed certificate with a trusted TLS certificate.
- Add centralized monitoring and alerting.
- Add automated backups for application data.
- Introduce production-grade secrets management.

---

**Project:** Todo DevOps Project
**Cloud Provider:** Amazon Web Services (AWS)
**Repository:** https://github.com/Mohamedarshad-alt/todo-devops-project
