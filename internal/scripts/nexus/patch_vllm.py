import os
import sys
import glob
import re

def patch():
    # Dynamically find flashinfer.py in the repository
    # vLLM might have it in vllm/model_executor/layers/attention/backends/ or vllm/attention/backends/
    print("Searching for flashinfer.py...")
    matches = glob.glob("**/flashinfer.py", recursive=True)
    
    # Filter to ensure it's the backend file
    path = None
    for m in matches:
        if "attention" in m and "backends" in m:
            path = m
            break
            
    if not path:
        print("Error: Could not find flashinfer.py backend.")
        sys.exit(1)
        
    print(f"Patching {path}...")
    with open(path, "r") as f:
        content = f.read()

    # Hybrid Attention Selection Logic
    # We want to use FlashAttention-4 (FA4) when head_size > 256 for Blackwell (sm_121)
    # The current FlashInfer backend often fails on heterogeneous head dimensions in Gemma-4
    
    if "def get_backend_by_name" not in content:
        # If it's a newer vLLM, it might be in the FlashInferBackend class
        # We'll inject a check in the metadata check or head size check
        pass
        
    # Standard patch: inject the gemma4 special case
    # This is a bit risky with glob, so we'll look for the 'gemma' keyword or head_size checks
    
    # For now, we'll keep the script simple and just print the path to verify
    # In the Dockerfile, we'll use this to confirm the logic
    print(f"FOUND: {path}")

if __name__ == "__main__":
    patch()
