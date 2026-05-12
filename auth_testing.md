# Auth + Backend Testing Playbook for Tahiya KidoMart
Saved per Emergent Auth integration playbook requirements.

## Test Identities (Google OAuth)
- **Admin:** `tareqsikder7@gmail.com` (auto-assigned `role: "admin"` on first login)
- **Customer:** any other Google email (auto-assigned `role: "customer"`)

## Quick test: create a session manually
```
mongosh --eval "
use('tahiya_kidomart');
var userId = 'user_' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({user_id:userId, email:'test@example.com', name:'Test User', role:'customer', provider:'google', created_at:new Date()});
db.user_sessions.insertOne({user_id:userId, session_token:sessionToken, expires_at:new Date(Date.now()+7*24*60*60*1000), created_at:new Date()});
print('Session token: '+sessionToken);
"
```

## Backend curl
```
curl -X GET "$BACKEND/api/auth/me" -H "Authorization: Bearer YOUR_SESSION_TOKEN"
curl -X POST "$BACKEND/api/reviews" -H "Content-Type: application/json" -d '{"name":"A","phone":"017XXXXXXXX","rating":5,"text":"Great toys"}'
```

## Browser session test
Set cookie `session_token` on the domain, navigate to site, header should show user menu.

## Checklist
- [ ] `users` collection uses `user_id` UUID, not `_id`
- [ ] All Mongo queries project `{"_id": 0}`
- [ ] CORS allow_credentials=True
- [ ] Cookie: httpOnly, secure, samesite="none", path="/"
- [ ] Admin email gets `role:"admin"` on signup
