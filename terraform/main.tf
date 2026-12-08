data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

# Create AWS Key Pair for SSH access
resource "aws_key_pair" "todo_key" {
  key_name   = "todo-devops-key"
  public_key = file("${path.module}/todo-devops-key.pub")
}

# Create Security Group
resource "aws_security_group" "todo_sg" {
  name        = "${var.project_name}-sg"
  description = "Security group for Todo application"

  ingress {
    description = "SSH access"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.ssh_allowed_cidr]
  }

  ingress {
    description = "HTTP access"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS access"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-sg"
  }
}

# Create EC2 Instance
resource "aws_instance" "todo_server" {
  ami                    = "ami-0307c6c34fef17219"
  instance_type          = var.instance_type
  key_name               = aws_key_pair.todo_key.key_name
  vpc_security_group_ids = [aws_security_group.todo_sg.id]

  tags = {
    Name = "${var.project_name}-server"
  }
}
