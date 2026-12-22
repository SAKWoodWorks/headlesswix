import { useEffect, useState } from 'react';
import { useMember } from '../hooks/members/useMember';
import { startWixLogin, finishWixLogin } from '../wix/members/hosted-login';
import { languagePath } from '../i18n/paths';

const accountLocaleKey = 'sak-account-locale';

export default function WixAccount({ callback = false }: { callback?: boolean }) {
  const member = useMember();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(callback);
  useEffect(() => {
    if (!callback) return;
    let cancelled = false;
    finishWixLogin().then(() => {
      if (cancelled) return;
      let originalPath = '/account/';
      try {
        originalPath = sessionStorage.getItem(accountLocaleKey) ?? originalPath;
        sessionStorage.removeItem(accountLocaleKey);
      } catch {}
      window.location.replace(languagePath('/account/', originalPath));
    }).catch(e => { if (!cancelled) { setError(e instanceof Error ? e.message : String(e)); setBusy(false); } });
    return () => { cancelled = true; };
  }, [callback]);
  async function login() {
    setBusy(true);
    setError('');
    try { sessionStorage.setItem(accountLocaleKey, languagePath('/account/')); } catch {}
    try { await startWixLogin(); } catch (e) { setError(e instanceof Error ? e.message : String(e)); setBusy(false); }
  }
  return <div className="account-card"><div className="account-emblem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-1a7 7 0 0 1 14 0v1"/></svg></div><p className="account-eyebrow">SAK WOODWORKS</p><h1>บัญชีสมาชิก</h1>{error && <p className="account-error" role="alert">{error}</p>}{busy || member.loading ? <p>กำลังดำเนินการ...</p> : member.loggedIn ? <><p>สวัสดี {member.member?.displayName || 'สมาชิก'}</p><p>คุณเข้าสู่ระบบด้วยบัญชีสมาชิกของ SAK WoodWorks แล้ว</p><button type="button" onClick={() => void member.logout(languagePath('/account/'))}>ออกจากระบบ</button></> : <><p>เข้าสู่ระบบหรือสมัครสมาชิกด้วยบัญชี SAK WoodWorks ของคุณ</p><button type="button" onClick={login}>เข้าสู่ระบบ / สมัครสมาชิก</button></>}<a href="/">กลับหน้าหลัก</a></div>;
}
