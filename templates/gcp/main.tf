# Helix OS — GCP Deployment Template (Cloud Run)
# This is a starting point. Customers should adapt to their infrastructure standards.

variable "customer_id" {
  description = "Customer identifier (from helix.manifest.json)"
  type        = string
}

variable "image_uri" {
  description = "Docker image URI from GitHub Container Registry"
  type        = string
}

variable "project_id" {
  description = "GCP project ID"
  type        = string
}

variable "region" {
  description = "GCP region"
  type        = string
  default     = "us-central1"
}

variable "cpu" {
  description = "Container CPU (e.g. '1' or '2')"
  type        = string
  default     = "1"
}

variable "memory" {
  description = "Container memory (e.g. '2Gi')"
  type        = string
  default     = "2Gi"
}

provider "google" {
  project = var.project_id
  region  = var.region
}

resource "google_cloud_run_v2_service" "helix" {
  name     = "helix-${var.customer_id}"
  location = var.region

  template {
    scaling {
      min_instance_count = 2
      max_instance_count = 10
    }

    containers {
      image = var.image_uri

      ports {
        container_port = 3000
      }

      resources {
        limits = {
          cpu    = var.cpu
          memory = var.memory
        }
      }

      env {
        name  = "NODE_ENV"
        value = "production"
      }
      env {
        name  = "PORT"
        value = "3000"
      }

      startup_probe {
        http_get {
          path = "/api/health"
          port = 3000
        }
        initial_delay_seconds = 5
        period_seconds        = 10
      }

      liveness_probe {
        http_get {
          path = "/api/health"
          port = 3000
        }
        period_seconds = 30
      }
    }
  }

  traffic {
    type    = "TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST"
    percent = 100
  }
}

# Allow unauthenticated access (customer manages auth via Helix OS auth layer)
resource "google_cloud_run_v2_service_iam_member" "public" {
  name     = google_cloud_run_v2_service.helix.name
  location = var.region
  role     = "roles/run.invoker"
  member   = "allUsers"
}

output "service_url" {
  value = google_cloud_run_v2_service.helix.uri
}
