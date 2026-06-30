#!/usr/bin/env bash
set -e

echo "1. 健康检查"
curl http://localhost:3001/api/health

echo "\n2. 上传示例知识库"
curl -F "file=@sample-knowledge/退款规则.md" http://localhost:3001/api/knowledge/upload

echo "\n3. 发起聊天测试"
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"退款多久能到账？","topK":5}'
