import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {build,ROOT} from './build.mjs';

const repo=path.dirname(ROOT);
const keyfile=path.join(ROOT,'_local','online-key.txt');
const output=path.join(ROOT,'data','online.enc.json');
const git=(...args)=>execFileSync('git',args,{cwd:repo,encoding:'utf8'}).trim();
try{
 if(git('branch','--show-current')!=='v2-development')throw Error('Chỉ đồng bộ từ nhánh v2-development.');
 fs.mkdirSync(path.dirname(keyfile),{recursive:true});
 const fresh=!fs.existsSync(keyfile);
 if(fresh)fs.writeFileSync(keyfile,crypto.randomBytes(32).toString('base64url')+'\n',{mode:0o600,flag:'wx'});
 const password=fs.readFileSync(keyfile,'utf8').trim();
 if(!password.length)throw Error('Khóa đồng bộ không được để trống.');
 const {catalog}=build({quiet:true});
 // Do not publish source paths or external local assets.
 const snapshot=JSON.parse(JSON.stringify(catalog));
 for(const item of [...snapshot.reports,...snapshot.projects,...snapshot.knowledge]){
   delete item.visualPath;delete item.path;
 }
 const salt=crypto.randomBytes(16),iv=crypto.randomBytes(12),iterations=600000;
 const key=crypto.pbkdf2Sync(password,salt,iterations,32,'sha256');
 const cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
 const payload=Buffer.concat([cipher.update(JSON.stringify(snapshot),'utf8'),cipher.final(),cipher.getAuthTag()]);
 fs.writeFileSync(output,JSON.stringify({v:1,iterations,salt:salt.toString('base64'),iv:iv.toString('base64'),payload:payload.toString('base64')})+'\n');
 const relative='work-journal/data/online.enc.json';
 git('add','--',relative);
 // Commit only this path, even if unrelated files are staged.
 git('commit','--only','-m','Sync encrypted Work Journal snapshot','--',relative);
 git('push','origin','v2-development');
 console.log('Da dong bo ban ma hoa. Khoa mo bao cao nam tai: '+keyfile);
 console.log('Khong chia se hoac dua file khoa len GitHub.');
}catch(e){console.error('Chua dong bo: '+e.message);process.exitCode=1;}
