"""
Unit Tests for RBAC Decorator
Verifies that require_roles correctly enforces Cognito claims security boundaries.
"""

import json
from rbac_decorator import require_roles


@require_roles(['OWNER'])
def owner_only_handler(event, context):
    return {'statusCode': 200, 'body': 'Owner success'}


@require_roles(['OWNER', 'MANAGER'])
def manager_or_owner_handler(event, context):
    return {'statusCode': 200, 'body': 'Management success'}


def test_missing_claims():
    event = {'requestContext': {}}
    res = owner_only_handler(event, None)
    assert res['statusCode'] == 401, f"Expected 401, got {res['statusCode']}"
    print("PASS: Missing claims returns 401 Unauthorized")


def test_forbidden_role():
    event = {
        'requestContext': {
            'authorizer': {
                'claims': {
                    'cognito:username': 'staff_user',
                    'cognito:groups': 'STAFF'
                }
            }
        }
    }
    res = owner_only_handler(event, None)
    assert res['statusCode'] == 403, f"Expected 403, got {res['statusCode']}"
    body = json.loads(res['body'])
    assert 'STAFF' in body['message']
    print("PASS: STAFF accessing OWNER endpoint returns 403 Forbidden")


def test_authorized_role():
    event = {
        'requestContext': {
            'authorizer': {
                'claims': {
                    'cognito:username': 'owner_user',
                    'cognito:groups': 'OWNER'
                }
            }
        }
    }
    res = owner_only_handler(event, None)
    assert res['statusCode'] == 200, f"Expected 200, got {res['statusCode']}"
    assert res['body'] == 'Owner success'
    print("PASS: OWNER accessing OWNER endpoint returns 200 OK")


def test_multiple_groups_list():
    event = {
        'requestContext': {
            'authorizer': {
                'claims': {
                    'cognito:username': 'manager_user',
                    'cognito:groups': ['STAFF', 'MANAGER']
                }
            }
        }
    }
    res = manager_or_owner_handler(event, None)
    assert res['statusCode'] == 200, f"Expected 200, got {res['statusCode']}"
    print("PASS: User with multiple groups allowed when one matches")


if __name__ == '__main__':
    test_missing_claims()
    test_forbidden_role()
    test_authorized_role()
    test_multiple_groups_list()
    print("\nALL RBAC DECORATOR TESTS PASSED!")
