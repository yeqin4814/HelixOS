#!/usr/bin/env python3
import sys
import json
import os
import argparse
from pathlib import Path

# Installation instructions (run this before using):
# pip install docling

def extract_with_docling(file_path):
    try:
        from docling.datamodel.base_models import InputFormat
        from docling.document_converter import DocumentConverter
        
        converter = DocumentConverter()
        result = converter.convert(file_path)
        
        # Docling provides rich markdown output
        return result.document.export_to_markdown()
    except ImportError:
        return None
    except Exception as e:
        print(f"Docling error: {e}", file=sys.stderr)
        return None

def extract_with_mammoth(file_path):
    try:
        import mammoth
        with open(file_path, "rb") as docx_file:
            result = mammoth.extract_raw_text(docx_file)
            return result.value
    except ImportError:
        return None
    except Exception as e:
        print(f"Mammoth error: {e}", file=sys.stderr)
        return None

def main():
    parser = argparse.ArgumentParser(description="Extract text/markdown from protocol documents (PDF/DOCX).")
    parser.add_argument("file_path", help="Path to the document file")
    parser.add_argument("--format", choices=["markdown", "text"], default="markdown", help="Output format")
    
    args = parser.parse_args()
    file_path = Path(args.file_path)
    
    if not file_path.exists():
        print(json.dumps({"error": f"File not found: {file_path}"}))
        sys.exit(1)

    # 1. Try Docling (Best for PDF/DOCX structural extraction)
    content = extract_with_docling(file_path)
    method = "docling"
    
    # 2. Fallback to Mammoth if Docling is missing or it's a DOCX and Docling failed
    if content is None and file_path.suffix.lower() == ".docx":
        content = extract_with_mammoth(file_path)
        method = "mammoth"
    
    if content is None:
        print(json.dumps({"error": "Failed to extract content with available tools. Please install 'docling' via pip."}))
        sys.exit(1)

    # Output structured result
    print(json.dumps({
        "content": content,
        "method": method,
        "file": file_path.name,
        "size": file_path.stat().st_size
    }))

if __name__ == "__main__":
    main()
