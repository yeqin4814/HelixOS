cd ~/helix-os-prod && rm -f pnpm-lock.yaml && npm run build && PORT=3002 nohup npm run start > blackwell_deploy.log 2>&1 &
