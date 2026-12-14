# Todo DevOps Project

An end-to-end DevOps project deploying a containerized Todo CRUD application on AWS EC2.

This project demonstrates Infrastructure as Code, configuration management, CI/CD, security scanning, automated deployment, rollback, HTTPS, and monitoring.

## 1. Project Overview

- Backend: Node.js and Express.js
- Frontend: HTML, CSS and JavaScript
- Database: SQLite
- Infrastructure: AWS EC2
- Infrastructure as Code: Terraform
- Configuration Management: Ansible
- Containerization: Docker and Docker Compose
- CI/CD: GitHub Actions
- Container Registry: GitHub Container Registry
- Security: npm audit and Trivy
- Deployment: AWS Systems Manager
- Reverse Proxy: Nginx
- Monitoring: Prometheus, Grafana and Node Exporter

## 2. Application Deployment Flow

1. Developer pushes code to GitHub.
2. GitHub Actions installs dependencies.
3. npm audit and backend tests execute.
4. Docker builds the application image.
5. Trivy scans for HIGH and CRITICAL vulnerabilities.
6. The image is published to GHCR.
7. GitHub Actions authenticates with AWS using OIDC.
8. AWS Systems Manager sends the deployment command to EC2.
9. The deployment script updates the application.
10. A health check verifies the deployment.
11. Failed deployments trigger automatic rollback.
12. Nginx provides HTTPS access to the application.

## 3. AWS Infrastructure

- Region: ap-south-1
- Operating System: Ubuntu 24.04 LTS
- EC2 Instance: t3.small
- Infrastructure provisioning: Terraform
- Remote state: Amazon S3
- State encryption and locking: Enabled
- Instance management: AWS Systems Manager

### Network Configuration

| Port | Purpose | Exposure |
|---|---|---|
| 22 | SSH | Restricted source CIDR |
| 80 | HTTP | Public |
| 443 | HTTPS | Public |
| 3000 | Todo application | Localhost only |
| 9090 | Prometheus | Localhost only |
| 3001 | Grafana | Localhost only |

Grafana is accessed through Nginx with source-IP restrictions.

## 4. CI/CD Pipeline

GitHub Actions performs:

- Dependency installation using npm ci
- Dependency audit using npm audit
- Backend automated tests
- Docker image build
- Trivy vulnerability scanning
- GHCR image publishing
- AWS authentication using OIDC
- EC2 deployment through Systems Manager
- Deployment status verification

Deployment runs on pushes to the main branch.

## 5. Deployment and Rollback

The deployment script is `scripts/deploy.sh`.

It validates version tags, pulls the requested image, updates the application, and checks application health.

If deployment fails, the script attempts to restore the previous working image.

Application data is stored in a persistent Docker named volume.

## 6. HTTPS Configuration

Nginx acts as the reverse proxy.

- HTTP requests are redirected to HTTPS.
- HTTPS listens on port 443.
- TLS 1.2 and TLS 1.3 are configured.
- Application traffic is forwarded to 127.0.0.1:3000.
- Grafana is served through the /grafana/ path.

A self-signed OpenSSL certificate is used for this lab environment. Production deployments should use a trusted certificate and custom domain.

## 7. Health Check Verification

Application endpoint: `https://<EC2_PUBLIC_IP>/health`

For the self-signed certificate used in this lab:

```bash
curl -k https://<EC2_PUBLIC_IP>/health
```

The endpoint reports application status and database connectivity.

## 8. Project Validation

- Backend automated tests.
- Successful Docker image build.
- Application health verification.
- Prometheus target health checks.
- Grafana dashboard verification.
- CI/CD workflow execution.
- EC2 deployment and rollback testing.

## 9. Documentation

Additional operational documentation is maintained in the `docs/` directory.
