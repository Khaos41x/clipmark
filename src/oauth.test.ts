import {it,expect} from 'vitest';
import {oauthCode} from '../extension/lib/oauth-callback';
const callback='https://edfkhdiinlhnbfikhdkidkbkcdalcjbf.chromiumapp.org/oauth';
it('aceita código somente no callback exato da extensão',()=>{expect(oauthCode(callback+'?code=one-use-code',callback)).toBe('one-use-code');expect(()=>oauthCode('https://evil.example/oauth?code=x',callback)).toThrow('inválido');expect(()=>oauthCode(callback+'/outra?code=x',callback)).toThrow('inválido');});
it('não aceita tokens implícitos nem cancelamento como sessão',()=>{expect(()=>oauthCode(callback+'#access_token=x',callback)).toThrow('não concluiu');expect(()=>oauthCode(callback+'?error=access_denied',callback)).toThrow('cancelado');});
