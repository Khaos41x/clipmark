"""Generate disposable Auth fixtures for production verification; never print passwords."""
from pathlib import Path
import bcrypt,secrets,json,uuid
ROOT=Path(__file__).resolve().parents[1]
users=[];statements=['begin;']
for label in ['a','b']:
 uid=str(uuid.uuid4());email=f'qa-{label}-{secrets.token_hex(6)}@clipmark.invalid';password=secrets.token_urlsafe(32)
 hashed=bcrypt.hashpw(password.encode(),bcrypt.gensalt()).decode()
 users.append({'id':uid,'email':email,'password':password})
 statements.append(f"insert into auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,recovery_token,email_change,email_change_token_new) values ('00000000-0000-0000-0000-000000000000','{uid}','authenticated','authenticated','{email}','{hashed}',now(),'{{\"provider\":\"email\",\"providers\":[\"email\"]}}','{{}}',now(),now(),'','','','');")
 statements.append(f"insert into auth.identities(id,user_id,provider_id,identity_data,provider,created_at,updated_at) values (gen_random_uuid(),'{uid}','{uid}','{{\"sub\":\"{uid}\",\"email\":\"{email}\",\"email_verified\":true}}','email',now(),now());")
statements.append('commit;')
(ROOT/'work/production-test-users.json').write_text(json.dumps(users),encoding='utf-8')
(ROOT/'work/auth-fixtures.sql').write_text('\n'.join(statements),encoding='utf-8')
print('\n'.join(statements))
