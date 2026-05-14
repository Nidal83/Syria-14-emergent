# Auth Testing Playbook (Emergent Managed Google Auth)

## Test User Setup
```bash
mongosh --eval "
use('test_database');
var userId = 'user_test' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'test.user@syria14.example',
  name: 'Test User',
  picture: 'https://via.placeholder.com/150',
  role: 'user',
  status: 'active',
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Token: ' + sessionToken);
print('UserID: ' + userId);
"
```

## Test endpoints
```bash
curl https://<host>/api/auth/me -H "Authorization: Bearer <TOKEN>"
curl https://<host>/api/properties
```

## Browser
Set cookie `session_token` (httpOnly=true, secure=true, sameSite=None, path=/) then navigate.

## Roles
- user → can favorite, inquire
- office → owns properties, status: pending|approved|rejected|suspended
- admin → full access (set role='admin' in users collection)
