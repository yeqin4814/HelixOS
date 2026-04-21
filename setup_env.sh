#!/bin/bash
export PATH=$PATH:/usr/local/bin:/opt/homebrew/bin
echo "Node version: $(node -v)"
echo "NPM version: $(npm -v)"
rm -f package-lock.json
npm install --legacy-peer-deps
