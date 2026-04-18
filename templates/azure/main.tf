# Helix OS — Azure Deployment Template (Azure Container Apps)
# This is a starting point. Customers should adapt to their infrastructure standards.

variable "customer_id" {
  description = "Customer identifier (from helix.manifest.json)"
  type        = string
}

variable "image_uri" {
  description = "Docker image URI from GitHub Container Registry"
  type        = string
}

variable "location" {
  description = "Azure region"
  type        = string
  default     = "eastus"
}

variable "cpu" {
  description = "Container CPU cores"
  type        = number
  default     = 1.0
}

variable "memory" {
  description = "Container memory (Gi)"
  type        = string
  default     = "2Gi"
}

provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "helix" {
  name     = "rg-helix-${var.customer_id}"
  location = var.location
}

resource "azurerm_log_analytics_workspace" "helix" {
  name                = "law-helix-${var.customer_id}"
  location            = azurerm_resource_group.helix.location
  resource_group_name = azurerm_resource_group.helix.name
  sku                 = "PerGB2018"
  retention_in_days   = 30
}

resource "azurerm_container_app_environment" "helix" {
  name                       = "cae-helix-${var.customer_id}"
  location                   = azurerm_resource_group.helix.location
  resource_group_name        = azurerm_resource_group.helix.name
  log_analytics_workspace_id = azurerm_log_analytics_workspace.helix.id
}

resource "azurerm_container_app" "helix" {
  name                         = "ca-helix-${var.customer_id}"
  container_app_environment_id = azurerm_container_app_environment.helix.id
  resource_group_name          = azurerm_resource_group.helix.name
  revision_mode                = "Single"

  template {
    min_replicas = 2
    max_replicas = 10

    container {
      name   = "helix-os"
      image  = var.image_uri
      cpu    = var.cpu
      memory = var.memory

      env {
        name  = "NODE_ENV"
        value = "production"
      }
      env {
        name  = "PORT"
        value = "3000"
      }

      liveness_probe {
        transport = "HTTP"
        path      = "/api/health"
        port      = 3000
      }

      readiness_probe {
        transport = "HTTP"
        path      = "/api/health"
        port      = 3000
      }
    }
  }

  ingress {
    external_enabled = true
    target_port      = 3000

    traffic_weight {
      percentage      = 100
      latest_revision = true
    }
  }
}

output "app_url" {
  value = azurerm_container_app.helix.ingress[0].fqdn
}
