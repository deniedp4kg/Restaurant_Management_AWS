"""
RBAC DECORATOR FOR SECURETABLE AWS LAMBDA FUNCTIONS
Author: Member 3 (Thành — DevSecOps & Cloud Lead)
Project: SecureTable - Restaurant Management System on AWS
Intended for: Member 1 (Khang — Backend Developer)

Bản review 2026-11-05 (chờ Thành duyệt):
  - Đọc được mọi định dạng claim `cognito:groups` có thể gặp khi đi qua API Gateway REST:
    list ["A","B"], chuỗi "A,B", chuỗi kiểu "[A B]" hoặc "[A, B]".
  - So khớp CHÍNH XÁC từng tên nhóm (không so khớp chuỗi con).
  - Thông báo 403 không lộ danh sách vai trò của người dùng; chi tiết được ghi log JSON
    (event = RBAC_DENIED) để tạo CloudWatch metric filter `RbacDeniedAttempts`.
  - Header CORS lấy từ biến môi trường CORS_ALLOW_ORIGIN (mặc định '*' khi dev).

Usage Example:
    from rbac_decorator import require_roles

    @require_roles(['ADMIN'])
    def lambda_handler(event, context):
        return {'statusCode': 200, 'body': 'Financial report data'}
"""

import functools
import json
import os
import re
from typing import Any, Iterable, List

_GROUP_SPLIT = re.compile(r"[,\s]+")


def parse_groups(raw: Any) -> List[str]:
    """Chuẩn hoá claim cognito:groups thành list tên nhóm (giữ nguyên chữ hoa/thường)."""
    if raw is None:
        return []
    if isinstance(raw, (list, tuple, set)):
        items: Iterable[Any] = raw
    elif isinstance(raw, str):
        text = raw.strip()
        if text.startswith('[') and text.endswith(']'):
            text = text[1:-1]
        items = _GROUP_SPLIT.split(text)
    else:
        return []
    return [str(g).strip().strip('"\'') for g in items if str(g).strip().strip('"\'')]


def _response(status: int, error: str, message: str) -> dict:
    return {
        'statusCode': status,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': os.environ.get('CORS_ALLOW_ORIGIN', '*'),
        },
        'body': json.dumps({'error': error, 'message': message}, ensure_ascii=False),
    }


def _log_denied(claims: dict, user_groups: List[str], allowed_roles: List[str], event: dict) -> None:
    """Log JSON một dòng -> CloudWatch Logs; metric filter: { $.event = "RBAC_DENIED" }."""
    request_context = event.get('requestContext', {}) or {}
    print(json.dumps({
        'event': 'RBAC_DENIED',
        'user': claims.get('cognito:username') or claims.get('sub') or 'unknown',
        'user_groups': user_groups,
        'required_roles': list(allowed_roles),
        'resource': request_context.get('resourcePath') or event.get('resource'),
        'method': request_context.get('httpMethod') or event.get('httpMethod'),
        'source_ip': (request_context.get('identity') or {}).get('sourceIp'),
        'request_id': request_context.get('requestId'),
    }, ensure_ascii=False))


def require_roles(allowed_roles: List[str]):
    """
    Decorator cho Lambda đứng sau API Gateway REST + Cognito User Pools Authorizer.
    - Thiếu claims (không qua authorizer / token lỗi)  -> 401
    - Không thuộc nhóm nào trong allowed_roles           -> 403 (+ log RBAC_DENIED)
    """
    if not allowed_roles:
        raise ValueError('require_roles cần ít nhất 1 vai trò')
    allowed = set(allowed_roles)

    def decorator(func):
        @functools.wraps(func)
        def wrapper(event, context):
            event = event or {}
            claims = ((event.get('requestContext') or {}).get('authorizer') or {}).get('claims') or {}

            if not claims:
                return _response(401, 'Unauthorized',
                                 'Yêu cầu định danh không hợp lệ hoặc thiếu Token xác thực.')

            user_groups = parse_groups(claims.get('cognito:groups'))

            if allowed.isdisjoint(user_groups):
                _log_denied(claims, user_groups, allowed_roles, event)
                return _response(403, 'Forbidden', 'Bạn không có quyền thực hiện thao tác này.')

            return func(event, context)
        return wrapper
    return decorator
