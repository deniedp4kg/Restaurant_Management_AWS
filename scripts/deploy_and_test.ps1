<#
.SYNOPSIS
    SecureTable Automated Deployment, Live AWS Verification and Smoke Test Script
.DESCRIPTION
    Automates deployment of the Serverless infrastructure via Terraform, performs live
    resource verification on AWS to ensure all assets are ACTIVE, executes an end-to-end
    smoke test against the API Gateway, exports configuration files for Backend/Frontend,
    and optionally launches the browser to view the running services.
.PARAMETER EnableWaf
    Toggle to enable AWS WAF. Default is false to strictly protect the budget.
.PARAMETER OpenBrowser
    Automatically open web browser to the CloudFront UI and API Gateway Healthcheck URL.
.EXAMPLE
    .\scripts\deploy_and_test.ps1
    .\scripts\deploy_and_test.ps1 -EnableWaf
    .\scripts\deploy_and_test.ps1 -OpenBrowser
#>

[CmdletBinding()]
param (
    [switch]$EnableWaf = $false,
    [switch]$OpenBrowser = $false
)

$ErrorActionPreference = "Stop"

function Print-Header ($msg) { 
    Write-Host "`n========================================================" -ForegroundColor Cyan
    Write-Host " $msg" -ForegroundColor Cyan
    Write-Host "========================================================" -ForegroundColor Cyan 
}
function Print-Success ($msg) { Write-Host "[SUCCESS] $msg" -ForegroundColor Green }
function Print-Warning ($msg) { Write-Host "[WARNING] $msg" -ForegroundColor Yellow }
function Print-ErrorMsg ($msg) { Write-Host "[ERROR]   $msg" -ForegroundColor Red }
function Print-Step ($msg) { Write-Host "`n>>> $msg" -ForegroundColor Magenta }
function Print-Detail ($k, $v) { Write-Host ("  {0,-30} : {1}" -f $k, $v) -ForegroundColor White }

Print-Header "SECURETABLE: AUTOMATED DEPLOYMENT AND LIVE AWS VERIFICATION"

# -------------------------------------------------------------------------------------------------
# 1. PREREQUISITE AND CREDENTIALS CHECK
# -------------------------------------------------------------------------------------------------
Print-Step "1. Kiem tra cong cu va Thong tin xac thuc AWS..."

# Check Terraform
if (-not (Get-Command "terraform" -ErrorAction SilentlyContinue)) {
    Print-ErrorMsg "Khong tim thay Terraform tren he thong. Vui long cai dat Terraform truoc!"
    exit 1
}
Print-Success "Terraform CLI da san sang."

# Check AWS CLI or Environment Credentials
$hasAwsCli = $null -ne (Get-Command "aws" -ErrorAction SilentlyContinue)
$awsIdentityArn = ""
if ($hasAwsCli) {
    try {
        $identityJson = aws sts get-caller-identity --output json 2>$null
        if ($LASTEXITCODE -eq 0 -and $identityJson) {
            $identity = $identityJson | ConvertFrom-Json
            $awsIdentityArn = $identity.Arn
            Print-Success "AWS Identity xac thuc thanh cong: $awsIdentityArn (Account: $($identity.Account))"
        } else {
            Print-Warning "AWS CLI da cai dat nhung chua cau hinh Access Key hoac token da het han."
            Write-Host "Vui long chay lenh 'aws configure' de nhap Access Key ID va Secret Access Key!" -ForegroundColor Yellow
            exit 1
        }
    } catch {
        Print-Warning "Khong the goi lenh 'aws sts get-caller-identity': $($_.Exception.Message)"
        exit 1
    }
} else {
    if ($env:AWS_ACCESS_KEY_ID -and $env:AWS_SECRET_ACCESS_KEY) {
        Print-Success "Phat hien AWS Credentials trong bien moi truong (AWS_ACCESS_KEY_ID)."
    } else {
        Print-ErrorMsg "Khong tim thay AWS CLI va chua co bien moi truong AWS_ACCESS_KEY_ID."
        Write-Host "HUONG DAN KHAC PHUC:" -ForegroundColor Yellow
        Write-Host "1. Cai dat AWS CLI: winget install Amazon.AWSCLI" -ForegroundColor Yellow
        Write-Host "2. Hoac nhap key truc tiep vao PowerShell:" -ForegroundColor Yellow
        Write-Host '   $env:AWS_ACCESS_KEY_ID="AKIAxxxxxxxx"' -ForegroundColor Gray
        Write-Host '   $env:AWS_SECRET_ACCESS_KEY="xxxxxxxxxxxx"' -ForegroundColor Gray
        Write-Host '   $env:AWS_DEFAULT_REGION="ap-southeast-1"' -ForegroundColor Gray
        exit 1
    }
}

# -------------------------------------------------------------------------------------------------
# 2. TERRAFORM INITIALIZATION AND DEPLOYMENT
# -------------------------------------------------------------------------------------------------
$origDir = Get-Location
$tfDir = Join-Path $PSScriptRoot "..\infra\terraform"
Push-Location $tfDir

try {
    Print-Step "2. Khoi tao Terraform Modules va Providers..."
    terraform init -backend=false -input=false
    if ($LASTEXITCODE -ne 0) {
        Print-ErrorMsg "terraform init that bai (mang/provider). Dung lai truoc khi apply."
        exit $LASTEXITCODE
    }

    # [Review 2026-11-05] Chan deploy khi chua khai bao email that cho SNS/Budgets
    $tfvarsPath = Join-Path (Get-Location) "terraform.tfvars"
    if (-not (Test-Path $tfvarsPath)) {
        Print-ErrorMsg "Chua co file infra/terraform/terraform.tfvars."
        Write-Host "  Copy terraform.tfvars.example -> terraform.tfvars va dien alert_emails bang email that." -ForegroundColor Yellow
        exit 1
    }
    $tfvarsText = Get-Content $tfvarsPath -Raw
    if ($tfvarsText -match '(?m)^\s*alert_emails\s*=.*(example\.com|ban-hay-thay-email-that)') {
        Print-ErrorMsg "alert_emails trong terraform.tfvars van la email mau. Hay doi sang email that (de nhan canh bao chi phi)."
        exit 1
    }

    $wafValue = if ($EnableWaf) { "true" } else { "false" }
    if ($EnableWaf) {
        Print-Warning "CHE DO WAF DANG BAT (Chi phi ~`$9/thang). Dung cho Pentest hoac Demo."
    } else {
        Print-Success "CHE DO TIET KIEM BAT: WAF = FALSE (Bao ve ngan sach `$10)."
    }

    Print-Step "3. Lap ke hoach (terraform plan) va Deploy ha tang len AWS (terraform apply)..."
    $planFile = "securetable.tfplan"
    terraform plan -input=false -var="enable_waf=$wafValue" -out="$planFile"
    if ($LASTEXITCODE -ne 0) {
        Print-ErrorMsg "Terraform Plan that bai! Kiem tra loi cu phap/bien/quyen IAM o tren."
        exit $LASTEXITCODE
    }
    terraform apply -input=false "$planFile"
    $applyExit = $LASTEXITCODE
    Remove-Item $planFile -Force -ErrorAction SilentlyContinue

    if ($applyExit -ne 0) {
        Print-ErrorMsg "Terraform Apply that bai! Vui long kiem tra lai quyen han IAM."
        exit $applyExit
    }
    Print-Success "Terraform apply hoan tat thanh cong!"

    # ---------------------------------------------------------------------------------------------
    # 3. EXTRACT ALL DEPLOYMENT OUTPUTS
    # ---------------------------------------------------------------------------------------------
    Print-Step "4. Trich xuat thong so he thong de ban giao cho nhom..."
    $rawOutputs = terraform output -json | ConvertFrom-Json

    $region         = $rawOutputs.aws_region.value
    $apiUrl         = $rawOutputs.api_gateway_invoke_url.value
    $userPoolId     = $rawOutputs.cognito_user_pool_id.value
    $userPoolEp     = $rawOutputs.cognito_user_pool_endpoint.value
    $webClientId    = $rawOutputs.cognito_web_client_id.value
    $cfDomain       = $rawOutputs.cloudfront_domain_name.value
    $cfDistId       = $rawOutputs.cloudfront_distribution_id.value
    $s3Frontend     = $rawOutputs.frontend_s3_bucket.value
    $s3Assets       = $rawOutputs.assets_s3_bucket.value
    $s3Backup       = $rawOutputs.backup_s3_bucket.value
    $snsTopicArn    = $rawOutputs.sns_topic_arn.value
    $snsTopicName   = $rawOutputs.sns_topic_name.value
    $budgetLimit    = $rawOutputs.budget_limit.value
    $wafStatus      = $rawOutputs.waf_status.value
    $tables         = $rawOutputs.dynamodb_tables.value

    # Save to JSON file for Backend and Frontend teams
    $deployInfo = [ordered]@{
        deployed_at                = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        deployed_by                = $awsIdentityArn
        aws_region                 = $region
        budget_limit               = $budgetLimit
        api_gateway_url            = $apiUrl
        cognito_user_pool_id       = $userPoolId
        cognito_user_pool_endpoint = $userPoolEp
        cognito_web_client_id      = $webClientId
        cloudfront_domain          = $cfDomain
        cloudfront_distribution_id = $cfDistId
        s3_frontend_bucket         = $s3Frontend
        s3_assets_bucket           = $s3Assets
        s3_backup_bucket           = $s3Backup
        sns_topic_arn              = $snsTopicArn
        sns_topic_name             = $snsTopicName
        dynamodb_tables            = $tables
        waf_status                 = $wafStatus
    }

    $backendConfigDir = Join-Path $PSScriptRoot "..\backend-config"
    $outputJsonPath = Join-Path $backendConfigDir "deployed_env.json"
    $deployInfo | ConvertTo-Json -Depth 5 | Set-Content $outputJsonPath
    Print-Success "Da luu thong so vao: backend-config/deployed_env.json"

    # Export .env format for direct usage in React and Python
    $envLines = @(
        "# SECURETABLE LIVE ENVIRONMENT VARIABLES",
        "VITE_AWS_REGION=$region",
        "VITE_API_GATEWAY_URL=$apiUrl",
        "VITE_COGNITO_USER_POOL_ID=$userPoolId",
        "VITE_COGNITO_CLIENT_ID=$webClientId",
        "VITE_CLOUDFRONT_DOMAIN=https://$cfDomain",
        "",
        "# S3 STORAGE BUCKETS (SEPARATION OF CONCERNS)",
        "S3_BUCKET_FRONTEND=$s3Frontend",
        "S3_BUCKET_ASSETS=$s3Assets",
        "S3_BUCKET_BACKUP=$s3Backup",
        "SNS_TOPIC_ALERTS_ARN=$snsTopicArn",
        "",
        "# DYNAMODB TABLES",
        "DYNAMODB_TABLE_ORDERS=$($tables.orders)",
        "DYNAMODB_TABLE_MENU=$($tables.menu_items)",
        "DYNAMODB_TABLE_INVENTORY=$($tables.inventory)",
        "DYNAMODB_TABLE_FINANCE=$($tables.daily_finance)",
        "DYNAMODB_TABLE_AUDIT=$($tables.audit_logs)",
        "DYNAMODB_ORDERS_GSI=status_created_at_idx"
    )
    $outputEnvPath = Join-Path $backendConfigDir "deployed_env.env"
    $envLines | Set-Content $outputEnvPath
    Print-Success "Da luu file moi truong: backend-config/deployed_env.env"

    # ---------------------------------------------------------------------------------------------
    # 4. LIVE VERIFICATION AUDIT ON AWS
    # ---------------------------------------------------------------------------------------------
    Print-Step "5. Kiem tra doi chieu truc tiep tren AWS (Live Resource Audit)..."
    
    if ($hasAwsCli) {
        Write-Host "Dang truy van AWS API kiem tra trang thai tung tai nguyen..." -ForegroundColor Cyan
        
        # Verify DynamoDB Tables
        Write-Host "`n  [+] Kiem tra 5 Bang DynamoDB:" -ForegroundColor White
        foreach ($prop in $tables.PSObject.Properties) {
            $tableName = $prop.Value
            try {
                $tblRaw = aws dynamodb describe-table --table-name $tableName --region $region --output json 2>$null
                if ($LASTEXITCODE -eq 0 -and $tblRaw) {
                    $tblDesc = $tblRaw | ConvertFrom-Json
                    $tblStatus = $tblDesc.Table.TableStatus
                    $gsiStatus = if ($tblDesc.Table.GlobalSecondaryIndexes) { $tblDesc.Table.GlobalSecondaryIndexes[0].IndexStatus } else { "N/A" }
                    Write-Host ("      • {0,-14} : {1} [STATUS: {2} | GSI: {3}]" -f $prop.Name, $tableName, $tblStatus, $gsiStatus) -ForegroundColor Green
                } else {
                    Write-Host ("      • {0,-14} : {1} [FAIL TO QUERY]" -f $prop.Name, $tableName) -ForegroundColor Red
                }
            } catch {
                Write-Host ("      • {0,-14} : {1} [ERROR]" -f $prop.Name, $tableName) -ForegroundColor Red
            }
        }

        # Verify Cognito
        Write-Host "`n  [+] Kiem tra Cognito User Pool va Groups:" -ForegroundColor White
        try {
            $upRaw = aws cognito-idp describe-user-pool --user-pool-id $userPoolId --region $region --output json 2>$null
            if ($LASTEXITCODE -eq 0 -and $upRaw) {
                $upDesc = $upRaw | ConvertFrom-Json
                Write-Host "      • User Pool     : $($upDesc.UserPool.Name) (MFA: $($upDesc.UserPool.MfaConfiguration))" -ForegroundColor Green
            }
            $grpRaw = aws cognito-idp list-groups --user-pool-id $userPoolId --region $region --output json 2>$null
            if ($LASTEXITCODE -eq 0 -and $grpRaw) {
                $groups = $grpRaw | ConvertFrom-Json
                $groupNames = ($groups.Groups | ForEach-Object { $_.GroupName }) -join ", "
                Write-Host "      • $(@($groups.Groups).Count) User Groups : $groupNames" -ForegroundColor Green
            }
        } catch {
            Write-Host "      • Cognito Pool  : $userPoolId [FAIL TO QUERY]" -ForegroundColor Red
        }

        # [Review 2026-11-05] Kiem tra THAT tren AWS thay vi in chu xanh co dinh
        function Test-AwsCall ([string]$label, [scriptblock]$call) {
            try {
                $out = & $call 2>$null
                if ($LASTEXITCODE -eq 0) {
                    Write-Host ("      • {0,-18}: OK {1}" -f $label, $out) -ForegroundColor Green
                    return $true
                }
            } catch {}
            Write-Host ("      • {0,-18}: KHONG XAC MINH DUOC" -f $label) -ForegroundColor Red
            $script:auditFailures++
            return $false
        }
        $script:auditFailures = 0

        Write-Host "`n  [+] Kiem tra 3 S3 Buckets (Separation of Concerns):" -ForegroundColor White
        foreach ($b in @($s3Frontend, $s3Assets, $s3Backup)) {
            [void](Test-AwsCall "S3 $($b.Split('-')[1])" { aws s3api get-public-access-block --bucket $b --region $region --query "PublicAccessBlockConfiguration.RestrictPublicBuckets" --output text })
        }

        Write-Host "`n  [+] Kiem tra Amazon SNS Alerting Topic:" -ForegroundColor White
        [void](Test-AwsCall "SNS subscriptions" { aws sns get-topic-attributes --topic-arn $snsTopicArn --region $region --query "Attributes.SubscriptionsConfirmed" --output text })
        Write-Host "      (Neu SubscriptionsConfirmed = 0: mo email va bam 'Confirm subscription' cua AWS)" -ForegroundColor Yellow

        Write-Host "`n  [+] Kiem tra API Gateway Stage:" -ForegroundColor White
        $apiId = ([uri]$apiUrl).Host.Split('.')[0]
        $stageName = ([uri]$apiUrl).AbsolutePath.Trim('/')
        [void](Test-AwsCall "API stage" { aws apigateway get-stage --rest-api-id $apiId --stage-name $stageName --region $region --query "stageName" --output text })

        Write-Host "`n  [+] Kiem tra CloudFront Distribution:" -ForegroundColor White
        [void](Test-AwsCall "CloudFront" { aws cloudfront get-distribution --id $cfDistId --query "Distribution.Status" --output text })
        Write-Host "      (Status 'InProgress' la binh thuong trong 5-15 phut dau)" -ForegroundColor Gray

        if ($script:auditFailures -gt 0) {
            Print-Warning "Co $($script:auditFailures) muc khong xac minh duoc tren AWS. Xem lai quyen IAM hoac cho vai phut roi chay lai."
        }
    } else {
        Print-Warning "Bo qua buoc kiem tra truc tiep vi chua co AWS CLI."
    }

    # ---------------------------------------------------------------------------------------------
    # 5. AUTOMATED SMOKE TEST PROBE
    # ---------------------------------------------------------------------------------------------
    Print-Step "6. Chay Smoke Test kiem tra API Gateway..."
    $healthUrl = "$apiUrl/health"
    Write-Host "Dang gui probe HTTP GET toi: $healthUrl ..." -ForegroundColor Cyan

    try {
        Start-Sleep -Seconds 3
        $response = Invoke-RestMethod -Uri $healthUrl -Method GET -TimeoutSec 10
        
        if ($response.status -eq "healthy") {
            Print-Success "SMOKE TEST PASSED! API Gateway hoat dong hoan hao:"
            Write-Host "  Response Payload: $($response | ConvertTo-Json -Compress)" -ForegroundColor Green
        } else {
            Print-Warning "API tra ve du lieu khong mong doi: $response"
        }
    } catch {
        Print-Warning "Chua the ket noi ngay toi $healthUrl (co the do DNS dang dong bo): $($_.Exception.Message)"
    }

    # ---------------------------------------------------------------------------------------------
    # 6. AUTO-OPEN BROWSER IF REQUESTED
    # ---------------------------------------------------------------------------------------------
    if ($OpenBrowser) {
        Print-Step "7. Tu dong mo trinh duyet cac giao dien he thong..."
        Write-Host "Dang mo trang API Healthcheck: $healthUrl" -ForegroundColor Cyan
        Start-Process $healthUrl
        
        Write-Host "Dang mo trang CloudFront HTTPS: https://$cfDomain" -ForegroundColor Cyan
        Start-Process "https://$cfDomain"
    }

    # ---------------------------------------------------------------------------------------------
    # 7. SUMMARY DASHBOARD
    # ---------------------------------------------------------------------------------------------
    Print-Header "BANG BAN GIAO THONG SO TOAN DIEN (SECURETABLE)"
    Print-Detail "AWS Region"            $region
    Print-Detail "AWS Budget Cap"        $budgetLimit
    Print-Detail "WAF Status"            $wafStatus
    Print-Detail "API Gateway URL"       $apiUrl
    Print-Detail "API Healthcheck"       $healthUrl
    Print-Detail "CloudFront Web HTTPS"  "https://$cfDomain"
    Print-Detail "CloudFront Dist ID"    $cfDistId
    Print-Detail "Cognito User Pool ID"  $userPoolId
    Print-Detail "Cognito Web Client ID" $webClientId
    Print-Detail "S3 Frontend Bucket"    $s3Frontend
    Print-Detail "S3 Assets Bucket"      $s3Assets
    Print-Detail "S3 Backup Bucket"      $s3Backup
    Print-Detail "SNS Alerts Topic"      $snsTopicName
    Write-Host "`n  Danh sach 5 Bang DynamoDB (NoSQL On-Demand):" -ForegroundColor White
    Write-Host "    1. Don hang (Orders)     : $($tables.orders) (GSI: status_created_at_idx)" -ForegroundColor Green
    Write-Host "    2. Thuc don (Menu)       : $($tables.menu_items)" -ForegroundColor Green
    Write-Host "    3. Kho hang (Inventory)  : $($tables.inventory)" -ForegroundColor Green
    Write-Host "    4. Thu chi (Finance)     : $($tables.daily_finance)" -ForegroundColor Green
    Write-Host "    5. Nhat ky (Audit Logs)  : $($tables.audit_logs)" -ForegroundColor Green

    Write-Host "`nLUU Y QUAN TRONG:" -ForegroundColor Yellow
    Write-Host "• File cau hinh da duoc luu tai: backend-config/deployed_env.json va deployed_env.env" -ForegroundColor White
    Write-Host "• Khi ket thuc buoi lam viec hoac nghi ngoi, BAT BUOC chay lenh sau de xoa sach ve 0đ:" -ForegroundColor Yellow
    Write-Host "  .\scripts\nuke_and_teardown.ps1" -ForegroundColor Red
}
finally {
    Pop-Location
}
