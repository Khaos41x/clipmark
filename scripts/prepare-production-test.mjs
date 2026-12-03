import {createClient} from '@supabase/supabase-js';
import {readFile,writeFile} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
const env=Object.fromEntries((await readFile('.env.local','utf8')).trim().split(/\r?\n/).map(l=>l.split(/=(.*)/s).slice(0,2)));
const client=createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false}});
const suffix=Date.now();const users=[];
for(const label of ['a','b']){
const email=`clipmark.qa.${label}.${suffix}@example.net`,password=randomBytes(30).toString('base64url');
const {data,error}=await client.auth.signUp({email,password});
if(error)throw new Error(error.message);
if(!data.user)throw new Error('Auth não criou identidade de teste.');
users.push({id:data.user.id,email,password});
}
await writeFile('work/production-test-users.json',JSON.stringify(users));
console.log('Identidades de teste criadas. Confirme somente estes IDs no SQL Editor:');
console.log(users.map(u=>u.id).join('\n'));
