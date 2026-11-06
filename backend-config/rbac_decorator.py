"""
RBAC DECORATOR FOR SECURETABLE AWS LAMBDA FUNCTIONS
Author: Member 3 (DevSecOps & Cloud Lead)
Project: SecureTable - Restaurant Management System on AWS
Intended for: Member 1 (Backend Developer)

Usage Example:
    from rbac_decorator import require_roles

    @require_roles(['OWNER'])
    def lambda_handler(event, context):
        # Only users belonging to the 'OWNER' group can execute this logic
        return {'statusCode': 200, 'body': 'Financial report data'}
"""

import functools
import json
from typing import List, Union


def require_roles(allowed_roles: List[str]):
    """
    Decorator for AWS Lambda functions fronted by API Gateway with Cognito User Pools Authorizer.
    Validates that the authenticated user belongs to at least one of the specified `allowed_roles`.
    If unauthorized or unauthenticated, immediately returns HTTP 403 Forbidden or HTTP 401 Unauthorized.
    """
    def decorator(func):
        @functools.wraps(func)
        def wrapper(event, context):
            # 1. Extract Claims injected by Cognito User Pools Authorizer
            request_context = event.get('requestContext', {})
            authorizer = request_context.get('authorizer', {})
            claims = authorizer.get('claims', {})

            if not claims:
                return {
                    'statusCode': 401,
                    'headers': {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*'
                    },
                    'body': json.dumps({
                        'error': 'Unauthorized',
                        'message': 'Yêu cầu định danh không hợp lệ hoặc thiếu Token xác thực.'
                    })
                }

            # 2. Extract User Groups (cognito:groups)
            # In Cognito claims, groups can be a list or a comma-separated string
            raw_groups: Union[str, list] = claims.get('cognito:groups', [])
            if isinstance(raw_groups, str):
                user_groups = [g.strip() for g in raw_groups.split(',') if g.strip()]
            elif isinstance(raw_groups, list):
                user_groups = [str(g).strip() for g in raw_groups]
            else:
                user_groups = []

            # 3. Check for Group Membership Intersection
            has_permission = any(role in user_groups for role in allowed_roles)

            if not has_permission:
                username = claims.get('cognito:username') or claims.get('email') or 'Unknown'
                return {
                    'statusCode': 403,
                    'headers': {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*'
                    },
                    'body': json.dumps({
                        'error': 'Forbidden',
                        'message': f'Truy cập bị từ chối: Tài khoản {username} (vai trò: {user_groups}) không có thẩm quyền thực hiện thao tác này.',
                        'required_roles': allowed_roles
                    })
                }

            # 4. Authorized: Proceed to Business Logic
            return func(event, context)
        return wrapper
    return decorator
