#!/bin/bash
set -x
echo "Starting git sync..."
rm -rf .git
git init
git add .
git commit -m "Initial commit from agent"
git remote add origin https://yeqin4814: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@github.com/yeqin4814/HelixOS.git
git branch -M main
git push -u origin main --force
echo "Git sync finished with status $?"
