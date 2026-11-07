"""
Unit tests cho rbac_decorator — chạy bằng:  python -m pytest -q backend-config
(hoặc: python backend-config/test_rbac_decorator.py)
"""

import json

import pytest

from rbac_decorator import parse_groups, require_roles


@require_roles(['ADMIN'])
def admin_only_handler(event, context):
    return {'statusCode': 200, 'body': 'Admin success'}


@require_roles(['ADMIN', 'INVENTORY'])
def admin_or_inventory_handler(event, context):
    return {'statusCode': 200, 'body': 'Inventory success'}


def _event(groups=None, username='user1'):
    claims = {'cognito:username': username}
    if groups is not None:
        claims['cognito:groups'] = groups
    return {'requestContext': {'authorizer': {'claims': claims},
                               'resourcePath': '/finance/report', 'httpMethod': 'GET',
                               'identity': {'sourceIp': '203.0.113.10'}, 'requestId': 'req-1'}}


# ---------- parse_groups: các định dạng có thể gặp ----------
@pytest.mark.parametrize('raw, expected', [
    (['ADMIN', 'WAITER'], ['ADMIN', 'WAITER']),
    ('ADMIN', ['ADMIN']),
    ('ADMIN,WAITER', ['ADMIN', 'WAITER']),
    ('ADMIN, WAITER', ['ADMIN', 'WAITER']),
    ('[ADMIN WAITER]', ['ADMIN', 'WAITER']),
    ('[ADMIN, WAITER]', ['ADMIN', 'WAITER']),
    ('["ADMIN","WAITER"]', ['ADMIN', 'WAITER']),
    ('', []),
    (None, []),
    (123, []),
])
def test_parse_groups_formats(raw, expected):
    assert parse_groups(raw) == expected


# ---------- 401 ----------
def test_missing_claims_returns_401():
    assert admin_only_handler({'requestContext': {}}, None)['statusCode'] == 401


def test_none_event_returns_401():
    assert admin_only_handler(None, None)['statusCode'] == 401


# ---------- 403 ----------
def test_wrong_role_returns_403_without_leaking_roles(capsys):
    res = admin_only_handler(_event('WAITER', 'waiter_lan'), None)
    assert res['statusCode'] == 403
    body = json.loads(res['body'])
    assert 'WAITER' not in body['message']          # không lộ vai trò ra client
    log = json.loads(capsys.readouterr().out.strip())
    assert log['event'] == 'RBAC_DENIED' and log['user'] == 'waiter_lan'
    assert log['source_ip'] == '203.0.113.10'


def test_user_without_any_group_returns_403():
    assert admin_only_handler(_event(None), None)['statusCode'] == 403


def test_no_substring_match():
    # "ADMIN_FAKE" hay "ADMINX" không được coi là ADMIN
    assert admin_only_handler(_event('ADMIN_FAKE,ADMINX'), None)['statusCode'] == 403


def test_case_sensitive_group_names():
    assert admin_only_handler(_event('admin'), None)['statusCode'] == 403


# ---------- 200 ----------
@pytest.mark.parametrize('groups', ['ADMIN', ['ADMIN'], '[KITCHEN ADMIN]', 'KITCHEN, ADMIN'])
def test_admin_allowed_in_all_formats(groups):
    assert admin_only_handler(_event(groups), None)['statusCode'] == 200


def test_multi_role_endpoint():
    assert admin_or_inventory_handler(_event(['INVENTORY']), None)['statusCode'] == 200


def test_empty_allowed_roles_rejected_at_import_time():
    with pytest.raises(ValueError):
        require_roles([])


if __name__ == '__main__':
    raise SystemExit(pytest.main([__file__, '-q']))
