output "ec2_public_ip" {
  description = "Public IP of Todo application server"
  value       = aws_instance.todo_server.public_ip
}

output "ec2_instance_id" {
  description = "EC2 instance ID"
  value       = aws_instance.todo_server.id
}