# Helix OS — AWS Deployment Template (ECS Fargate)
# This is a starting point. Customers should adapt to their infrastructure standards.

variable "customer_id" {
  description = "Customer identifier (from helix.manifest.json)"
  type        = string
}

variable "image_uri" {
  description = "Docker image URI from GitHub Container Registry"
  type        = string
}

variable "region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "cpu" {
  description = "Fargate task CPU units"
  type        = number
  default     = 1024
}

variable "memory" {
  description = "Fargate task memory (MiB)"
  type        = number
  default     = 2048
}

provider "aws" {
  region = var.region
}

# --- Networking ---

resource "aws_vpc" "helix" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  tags = { Name = "helix-${var.customer_id}" }
}

resource "aws_subnet" "public" {
  count                   = 2
  vpc_id                  = aws_vpc.helix.id
  cidr_block              = "10.0.${count.index}.0/24"
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = true
  tags = { Name = "helix-${var.customer_id}-public-${count.index}" }
}

data "aws_availability_zones" "available" {}

resource "aws_internet_gateway" "helix" {
  vpc_id = aws_vpc.helix.id
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.helix.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.helix.id
  }
}

resource "aws_route_table_association" "public" {
  count          = 2
  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# --- ECS ---

resource "aws_ecs_cluster" "helix" {
  name = "helix-${var.customer_id}"
}

resource "aws_ecs_task_definition" "helix" {
  family                   = "helix-${var.customer_id}"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.cpu
  memory                   = var.memory
  execution_role_arn       = aws_iam_role.ecs_execution.arn

  container_definitions = jsonencode([{
    name      = "helix-os"
    image     = var.image_uri
    essential = true
    portMappings = [{ containerPort = 3000, protocol = "tcp" }]
    environment = [
      { name = "NODE_ENV", value = "production" },
      { name = "PORT", value = "3000" }
    ]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        "awslogs-group"         = "/ecs/helix-${var.customer_id}"
        "awslogs-region"        = var.region
        "awslogs-stream-prefix" = "helix"
      }
    }
  }])
}

resource "aws_ecs_service" "helix" {
  name            = "helix-${var.customer_id}"
  cluster         = aws_ecs_cluster.helix.id
  task_definition = aws_ecs_task_definition.helix.arn
  desired_count   = 2
  launch_type     = "FARGATE"

  network_configuration {
    subnets         = aws_subnet.public[*].id
    security_groups = [aws_security_group.helix.id]
    assign_public_ip = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.helix.arn
    container_name   = "helix-os"
    container_port   = 3000
  }
}

# --- ALB ---

resource "aws_lb" "helix" {
  name               = "helix-${var.customer_id}"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = aws_subnet.public[*].id
}

resource "aws_lb_target_group" "helix" {
  name        = "helix-${var.customer_id}"
  port        = 3000
  protocol    = "HTTP"
  vpc_id      = aws_vpc.helix.id
  target_type = "ip"

  health_check {
    path = "/api/health"
  }
}

resource "aws_lb_listener" "helix" {
  load_balancer_arn = aws_lb.helix.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-2021-06"
  certificate_arn   = var.certificate_arn

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.helix.arn
  }
}

variable "certificate_arn" {
  description = "ACM certificate ARN for HTTPS"
  type        = string
  default     = ""
}

# --- Security Groups ---

resource "aws_security_group" "helix" {
  name   = "helix-${var.customer_id}-ecs"
  vpc_id = aws_vpc.helix.id

  ingress {
    from_port       = 3000
    to_port         = 3000
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_security_group" "alb" {
  name   = "helix-${var.customer_id}-alb"
  vpc_id = aws_vpc.helix.id

  ingress {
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
}

# --- IAM ---

resource "aws_iam_role" "ecs_execution" {
  name = "helix-${var.customer_id}-ecs-execution"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action    = "sts:AssumeRole"
      Effect    = "Allow"
      Principal = { Service = "ecs-tasks.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "ecs_execution" {
  role       = aws_iam_role.ecs_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_cloudwatch_log_group" "helix" {
  name              = "/ecs/helix-${var.customer_id}"
  retention_in_days = 30
}

# --- Outputs ---

output "alb_dns" {
  value = aws_lb.helix.dns_name
}

output "cluster_name" {
  value = aws_ecs_cluster.helix.name
}
