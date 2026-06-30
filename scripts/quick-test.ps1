Write-Host "1. 健康检查"
Invoke-RestMethod http://localhost:3001/api/health

Write-Host "2. 上传示例知识库"
$form = @{ file = Get-Item "sample-knowledge/退款规则.md" }
Invoke-RestMethod -Uri http://localhost:3001/api/knowledge/upload -Method Post -Form $form

Write-Host "3. 发起聊天测试"
$body = @{ message = "退款多久能到账？"; topK = 5 } | ConvertTo-Json
Invoke-RestMethod -Uri http://localhost:3001/api/chat -Method Post -ContentType "application/json" -Body $body
