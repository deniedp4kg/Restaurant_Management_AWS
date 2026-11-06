<#
.SYNOPSIS
    SecureTable Complete Nuke and Zero-Cost Teardown Script
.DESCRIPTION
    Safely and thoroughly destroys ALL resources created on AWS by Terraform.
    Includes deep-cleaning of S3 buckets (versions, delete markers, multipart uploads),
    purging lingering CloudWatch Log Groups, executing Terraform Destroy with retry,
    and running an exhaustive 360-degree post-destroy verification audit on AWS to ensure
    0 lingering services and $0 leftover costs.
.PARAMETER Force
    Bypass interactive confirmation prompt and immediately execute complete teardown.
.EXAMPLE
    .\scripts\nuke_and_teardown.ps1
    .\scripts\nuke_and_teardown.ps1 -Force
#>

[CmdletBinding()]
param (
    [switch]$Force = $false
)

$ErrorActionPreference = "Stop"

function Print-Header ($msg) { 
    Write-Host "`n========================================================" -ForegroundColor Red
    Write-Host " $msg" -ForegroundColor Red
    Write-Host "========================================================" -ForegroundColor Red 
}
function Print-ZeroCost ($msg) { Write-Host "[ZERO-COST] $msg" -ForegroundColor Green }
function Print-Warning ($msg) { Write-Host "[WARNING]   $msg" -ForegroundColor Yellow }
function Print-ErrorMsg ($msg) { Write-Host "[ERROR]     $msg" -ForegroundColor Red }
function Print-Step ($msg) { Write-Host "`n>>> $msg" -ForegroundColor Yellow }
function Print-AuditRow ($service, $status, $cost) { 
    Write-Host ("  • {0,-28} : {1,-18} [Chi phi: {2}]" -f $service, $status, $cost) -ForegroundColor Green 
}

Print-Header "SECURETABLE: 100% COMPLETE NUKE AND ZERO-COST TEARDOWN"

# -------------------------------------------------------------------------------------------------
# 1. SAFETY CONFIRMATION
# -------------------------------------------------------------------------------------------------
# [Review 2026-11-05] Hien ro dang xoa tren TAI KHOAN nao truoc khi xac nhan
if (Get-Command "aws" -ErrorAction SilentlyContinue) {
    try {
        $who = aws sts get-caller-identity --query "[Account,Arn]" --output text 2>$null
        if ($LASTEXITCODE -eq 0 -and $who) { Write-Host "Tai khoan AWS dang dung: $who" -ForegroundColor Magenta }
    } catch {}
}

if (-not $Force) {
    Print-Warning "CANH BAO NGHIEP VU: Lenh nay se XOA VINH VIEN TOAN BO TAI NGUYEN tren AWS!"
    Write-Host "Bao gom: 5 bang DynamoDB, Cognito User Pool, API Gateway, S3, CloudFront, WAF." -ForegroundColor Yellow
    Write-Host "Sau khi xoa, chi phi se tro ve 0 USD, khong con bat ky dich vu nao phat sinh tien." -ForegroundColor Green
    
    $confirmation = Read-Host "`nNhap chinh xac chu 'DESTROY' de xac nhan xoa sach"
    if ($confirmation -ne "DESTROY") {
        Write-Host "Huy bo thao tac. Tai nguyen van duoc giu nguyen an toan." -ForegroundColor Cyan
        exit 0
    }
}

$origDir = Get-Location
$tfDir = Join-Path $PSScriptRoot "..\infra\terraform"
Push-Location $tfDir

try {
    $hasAwsCli = $null -ne (Get-Command "aws" -ErrorAction SilentlyContinue)
    $region = "ap-southeast-1"

    # [Review 2026-11-05] Lay ten bucket/API cua CHINH stack nay tu Terraform output,
    # tranh xoa nham bucket khac co tien to "securetable-" (vi du bucket luu Terraform state sau nay).
    $stackBuckets = @()
    $stackApiId = ""
    try {
        $outJson = terraform output -json 2>$null
        if ($LASTEXITCODE -eq 0 -and $outJson) {
            $o = $outJson | ConvertFrom-Json
            $stackBuckets = @($o.frontend_s3_bucket.value, $o.assets_s3_bucket.value, $o.backup_s3_bucket.value) | Where-Object { $_ }
            if ($o.aws_region.value) { $region = $o.aws_region.value }
            if ($o.api_gateway_invoke_url.value) { $stackApiId = ([uri]$o.api_gateway_invoke_url.value).Host.Split('.')[0] }
        }
    } catch {}

    # ---------------------------------------------------------------------------------------------
    # 2. PRE-CLEANUP: DEEP EMPTY ALL S3 BUCKETS (OBJECTS, VERSIONS, MULTIPART)
    # ---------------------------------------------------------------------------------------------
    Print-Step "1. Don sach triet de file, version va multipart uploads trong S3 Buckets..."

    if ($hasAwsCli) {
        try {
            $bucketsRaw = aws s3api list-buckets --output json 2>$null
            if ($LASTEXITCODE -eq 0 -and $bucketsRaw) {
                $allBuckets = ($bucketsRaw | ConvertFrom-Json).Buckets
                if ($stackBuckets.Count -gt 0) {
                    $targetBuckets = @($allBuckets | Where-Object { $stackBuckets -contains $_.Name } | ForEach-Object { $_.Name })
                } else {
                    # Khong co state: chi xu ly bucket dung mau ten cua stack (securetable-<loai>-<env>-<hex>)
                    $targetBuckets = @($allBuckets | Where-Object { $_.Name -match '^securetable-(frontend|assets|backup)-[a-z0-9]+-[0-9a-f]{8}$' } | ForEach-Object { $_.Name })
                    if ($targetBuckets.Count -gt 0) { Print-Warning "Khong doc duoc Terraform output, dung mau ten: $($targetBuckets -join ', ')" }
                }

                if ($targetBuckets.Count -gt 0) {
                    foreach ($b in $targetBuckets) {
                        Write-Host "  Dang lam rong triet de bucket: $b ..." -ForegroundColor Cyan

                        # 1. Abort incomplete multipart uploads
                        $multiRaw = aws s3api list-multipart-uploads --bucket $b --output json 2>$null
                        if ($multiRaw) {
                            $multiparts = $multiRaw | ConvertFrom-Json
                            if ($multiparts.Uploads) {
                                foreach ($u in $multiparts.Uploads) {
                                    aws s3api abort-multipart-upload --bucket $b --key $u.Key --upload-id $u.UploadId 2>$null | Out-Null
                                }
                            }
                        }

                        # 2. Delete all current objects
                        aws s3 rm "s3://$b" --recursive 2>$null | Out-Null

                        # 3. Delete all versions and delete markers in loops until empty
                        $hasMore = $true
                        while ($hasMore) {
                            $versionsRaw = aws s3api list-object-versions --bucket $b --max-items 500 --output json 2>$null
                            $deletedCount = 0

                            if ($versionsRaw) {
                                $versions = $versionsRaw | ConvertFrom-Json
                                if ($versions.Versions) {
                                    foreach ($v in $versions.Versions) {
                                        aws s3api delete-object --bucket $b --key $v.Key --version-id $v.VersionId 2>$null | Out-Null
                                        $deletedCount++
                                    }
                                }
                                if ($versions.DeleteMarkers) {
                                    foreach ($m in $versions.DeleteMarkers) {
                                        aws s3api delete-object --bucket $b --key $m.Key --version-id $m.VersionId 2>$null | Out-Null
                                        $deletedCount++
                                    }
                                }
                                if ($deletedCount -eq 0 -or -not $versions.NextToken) {
                                    $hasMore = $false
                                }
                            } else {
                                $hasMore = $false
                            }
                        }
                        Write-Host "  Da lam rong 100% bucket: $b" -ForegroundColor Green
                    }
                    Print-ZeroCost "Da don sach toan bo du lieu rac trong cac S3 Buckets."
                } else {
                    Write-Host "  Khong tim thay S3 bucket nao mang tien to 'securetable-' can lam rong." -ForegroundColor Gray
                }
            }
        } catch {
            Print-Warning "Co loi khi don S3 bang CLI, Terraform se su dung co force_destroy de xoa."
        }
    }

    # ---------------------------------------------------------------------------------------------
    # 3. EXECUTE TERRAFORM DESTROY (WITH SMART STATE CHECK AND RETRY)
    # ---------------------------------------------------------------------------------------------
    $stateFile = "terraform.tfstate"
    $hasActiveState = $false
    if (Test-Path $stateFile) {
        try {
            $stateJson = Get-Content $stateFile -Raw | ConvertFrom-Json
            if ($stateJson.resources -and $stateJson.resources.Count -gt 0) {
                $hasActiveState = $true
            }
        } catch {}
    }

    if ($hasActiveState) {
        Print-Step "2. Thuc thi lenh 'terraform destroy' huy diet toan bo ha tang..."
        terraform destroy -auto-approve

        if ($LASTEXITCODE -ne 0) {
            Print-Warning "Phat hien canh bao hoac loi tam thoi o lan destroy thu nhat. Dang thu lai lan 2..."
            Start-Sleep -Seconds 5
            terraform destroy -auto-approve
            if ($LASTEXITCODE -ne 0) {
                Print-ErrorMsg "Terraform Destroy gap loi sau 2 lan thu! Vui long kiem tra chi tiet loi phia tren."
                exit $LASTEXITCODE
            }
        }
        Print-ZeroCost "Terraform da hoan tat huy toan bo tai nguyen duoc quan ly!"
    } else {
        Print-Step "2. Kiem tra Terraform State..."
        Print-ZeroCost "Terraform State trong hoac chua deploy. Khong co tai nguyen Terraform nao can huy."
    }

    # ---------------------------------------------------------------------------------------------
    # 4. PURGE LINGERING CLOUDWATCH LOG GROUPS (PREVENT STORAGE FEES)
    # ---------------------------------------------------------------------------------------------
    Print-Step "3. Don dep cac CloudWatch Log Groups tu sinh (chong phat sinh phi luu tru)..."
    if ($hasAwsCli) {
        try {
            $logRaw = aws logs describe-log-groups --region $region --output json 2>$null
            if ($logRaw) {
                $logGroups = ($logRaw | ConvertFrom-Json).logGroups
                if ($logGroups) {
                    foreach ($lg in $logGroups) {
                        $lgName = $lg.logGroupName
                        $isOurApiLog = ($stackApiId -ne "") -and ($lgName -like "API-Gateway-Execution-Logs_$stackApiId/*")
                        if ($lgName -like "*securetable*" -or $isOurApiLog) {
                            Write-Host "  Dang xoa CloudWatch Log Group: $lgName ..." -ForegroundColor Cyan
                            aws logs delete-log-group --log-group-name $lgName --region $region 2>$null | Out-Null
                        }
                    }
                }
            }
            Print-ZeroCost "Da don sach cac CloudWatch Log Groups lien quan den du an."
        } catch {
            Print-Warning "Khong the truy van CloudWatch Log Groups: $($_.Exception.Message)"
        }
    }

    # Remove local deployed_env files to prevent stale configuration
    $backendConfigDir = Join-Path $PSScriptRoot "..\backend-config"
    $jsonPath = Join-Path $backendConfigDir "deployed_env.json"
    $envPath  = Join-Path $backendConfigDir "deployed_env.env"
    if (Test-Path $jsonPath) { Remove-Item $jsonPath -Force; Write-Host "  Da xoa file: backend-config/deployed_env.json" -ForegroundColor Gray }
    if (Test-Path $envPath)  { Remove-Item $envPath -Force;  Write-Host "  Da xoa file: backend-config/deployed_env.env"  -ForegroundColor Gray }

    # ---------------------------------------------------------------------------------------------
    # 5. POST-DESTROY AUDIT (HAU KIEM AN NINH 360 DO TRUC TIEP TREN AWS)
    # ---------------------------------------------------------------------------------------------
    Print-Step "4. Ra soat hau kiem 360 do tren AWS: Dam bao 0% tai nguyen chay ngam..."

    if ($hasAwsCli) {
        $lingeringIssues = @()

        # Check DynamoDB
        try {
            $tblRaw = aws dynamodb list-tables --region $region --output json 2>$null
            if ($tblRaw) {
                $allTbls = ($tblRaw | ConvertFrom-Json).TableNames
                $matchedTbls = @($allTbls | Where-Object { $_ -like "*securetable*" })
                if ($matchedTbls.Count -gt 0) { $lingeringIssues += "DynamoDB Table con sot: $($matchedTbls -join ', ')" }
            }
        } catch { $lingeringIssues += "Khong kiem tra duoc (loi CLI/quyen): $($_.Exception.Message)" }

        # Check API Gateway
        try {
            $apiRaw = aws apigateway get-rest-apis --region $region --output json 2>$null
            if ($apiRaw) {
                $allApis = ($apiRaw | ConvertFrom-Json).items
                $matchedApis = @($allApis | Where-Object { $_.name -like "*securetable*" } | ForEach-Object { $_.name })
                if ($matchedApis.Count -gt 0) { $lingeringIssues += "API Gateway con sot: $($matchedApis -join ', ')" }
            }
        } catch { $lingeringIssues += "Khong kiem tra duoc (loi CLI/quyen): $($_.Exception.Message)" }

        # Check Cognito
        try {
            $poolRaw = aws cognito-idp list-user-pools --max-results 60 --region $region --output json 2>$null
            if ($poolRaw) {
                $allPools = ($poolRaw | ConvertFrom-Json).UserPools
                $matchedPools = @($allPools | Where-Object { $_.Name -like "*securetable*" } | ForEach-Object { $_.Name })
                if ($matchedPools.Count -gt 0) { $lingeringIssues += "Cognito User Pool con sot: $($matchedPools -join ', ')" }
            }
        } catch { $lingeringIssues += "Khong kiem tra duoc (loi CLI/quyen): $($_.Exception.Message)" }

        # Check WAF
        try {
            $wafRaw = aws wafv2 list-web-acls --scope REGIONAL --region $region --output json 2>$null
            if ($wafRaw) {
                $allWafs = ($wafRaw | ConvertFrom-Json).WebACLs
                $matchedWafs = @($allWafs | Where-Object { $_.Name -like "*securetable*" } | ForEach-Object { $_.Name })
                if ($matchedWafs.Count -gt 0) { $lingeringIssues += "WAF WebACL con sot: $($matchedWafs -join ', ')" }
            }
        } catch { $lingeringIssues += "Khong kiem tra duoc (loi CLI/quyen): $($_.Exception.Message)" }

        # Check S3
        try {
            $s3Raw = aws s3api list-buckets --output json 2>$null
            if ($s3Raw) {
                $allS3 = ($s3Raw | ConvertFrom-Json).Buckets
                $matchedS3 = @($allS3 | Where-Object { ($stackBuckets -contains $_.Name) -or ($_.Name -match '^securetable-(frontend|assets|backup)-[a-z0-9]+-[0-9a-f]{8}$') } | ForEach-Object { $_.Name })
                if ($matchedS3.Count -gt 0) { $lingeringIssues += "S3 Bucket con sot: $($matchedS3 -join ', ')" }
            }
        } catch { $lingeringIssues += "Khong kiem tra duoc (loi CLI/quyen): $($_.Exception.Message)" }

        # Check CloudWatch Log Groups
        try {
            $cwRaw = aws logs describe-log-groups --region $region --output json 2>$null
            if ($cwRaw) {
                $allLogs = ($cwRaw | ConvertFrom-Json).logGroups
                $matchedLogs = @($allLogs | Where-Object { $_.logGroupName -like "*securetable*" } | ForEach-Object { $_.logGroupName })
                if ($matchedLogs.Count -gt 0) { $lingeringIssues += "CloudWatch Log Group con sot: $($matchedLogs -join ', ')" }
            }
        } catch { $lingeringIssues += "Khong kiem tra duoc (loi CLI/quyen): $($_.Exception.Message)" }

        # [Review 2026-11-05] Check CloudFront (global) — ban cu bo sot
        try {
            $cfRaw = aws cloudfront list-distributions --query "DistributionList.Items[?contains(Comment, 'SecureTable')].[Id,Status]" --output json 2>$null
            if ($LASTEXITCODE -eq 0 -and $cfRaw) {
                $cfItems = @($cfRaw | ConvertFrom-Json)
                if ($cfItems.Count -gt 0) { $lingeringIssues += "CloudFront con sot: $(($cfItems | ForEach-Object { $_ -join ':' }) -join ', ')" }
            }
        } catch { $lingeringIssues += "Khong kiem tra duoc (loi CLI/quyen): $($_.Exception.Message)" }

        # Check SNS Topics
        try {
            $snsRaw = aws sns list-topics --region $region --output json 2>$null
            if ($snsRaw) {
                $allSns = ($snsRaw | ConvertFrom-Json).Topics
                $matchedSns = @($allSns | Where-Object { $_.TopicArn -like "*securetable*" } | ForEach-Object { $_.TopicArn })
                if ($matchedSns.Count -gt 0) { $lingeringIssues += "SNS Topic con sot: $($matchedSns -join ', ')" }
            }
        } catch { $lingeringIssues += "Khong kiem tra duoc (loi CLI/quyen): $($_.Exception.Message)" }

        if ($lingeringIssues.Count -gt 0) {
            Print-ErrorMsg "CANH BAO: Phat hien mot so tai nguyen chua bi xoa het:"
            foreach ($issue in $lingeringIssues) {
                Write-Host "  - $issue" -ForegroundColor Red
            }
            Write-Host "`nKHONG cap chung nhan Zero-Cost. Xu ly cac muc tren (hoac chay lai script) roi kiem tra Billing." -ForegroundColor Red
            exit 2
        }
        Print-ZeroCost "XAC NHAN AUDIT: Khong con tai nguyen SecureTable nao trong cac dich vu da kiem tra."
    } else {
        Print-Warning "Khong co AWS CLI nen KHONG the hau kiem. Khong cap chung nhan Zero-Cost."
        exit 3
    }

    # ---------------------------------------------------------------------------------------------
    # 6. ZERO-COST REPORT (chi in khi hau kiem sach)
    # ---------------------------------------------------------------------------------------------
    Print-Header "KET QUA HAU KIEM: KHONG CON TAI NGUYEN SECURETABLE"
    Print-AuditRow "DynamoDB (5 bang)"            "KHONG CON"  "0.00 USD"
    Print-AuditRow "API Gateway"                  "KHONG CON"  "0.00 USD"
    Print-AuditRow "Cognito User Pool"            "KHONG CON"  "0.00 USD"
    Print-AuditRow "S3 (frontend/assets/backup)"  "KHONG CON"  "0.00 USD"
    Print-AuditRow "SNS Topic"                    "KHONG CON"  "0.00 USD"
    Print-AuditRow "CloudFront Distribution"      "KHONG CON"  "0.00 USD"
    Print-AuditRow "WAF v2 WebACL"                "KHONG CON"  "0.00 USD"
    Print-AuditRow "CloudWatch Log Groups"        "KHONG CON"  "0.00 USD"

    Write-Host "`n========================================================" -ForegroundColor Green
    Write-Host " Luu y: chi phi da phat sinh TRUOC khi xoa van duoc tinh trong hoa don thang nay." -ForegroundColor Yellow
    Write-Host " Kiem tra lai sau 24h tai Billing > Bills / Cost Explorer." -ForegroundColor Yellow
    Write-Host " Thoi diem hau kiem: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" -ForegroundColor Green
    Write-Host "========================================================`n" -ForegroundColor Green
}
finally {
    Pop-Location
}
