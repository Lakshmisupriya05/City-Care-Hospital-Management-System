'use client';
import { useState } from 'react';
import { useAuthStore } from '../../store/auth.store';
import { useForm } from 'react-hook-form';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Lock, Shield, Bell, User, Eye, EyeOff, CheckCircle } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile'|'password'|'mfa'|'notifications'>('profile');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [mfaSetup, setMfaSetup] = useState<{ secret: string; qrCode: string } | null>(null);
  const [mfaToken, setMfaToken] = useState('');
  const [mfaLoading, setMfaLoading] = useState(false);

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { isSubmitting: pwdSubmitting } } = useForm();

  const onPasswordChange = async (data: any) => {
    if (data.newPassword !== data.confirmPassword) { toast.error('Passwords do not match'); return; }
    try {
      await api.patch('/auth/me/password', { currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed successfully');
      resetPwd();
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed to change password'); }
  };

  const setupMfa = async () => {
    setMfaLoading(true);
    try {
      const { data } = await api.post('/auth/mfa/setup');
      setMfaSetup(data.data);
    } catch { toast.error('MFA setup failed'); }
    finally { setMfaLoading(false); }
  };

  const verifyMfa = async () => {
    if (!mfaToken) return;
    setMfaLoading(true);
    try {
      await api.post('/auth/mfa/verify', { userId: user?.id, token: mfaToken });
      toast.success('MFA enabled successfully');
      setMfaSetup(null);
      setMfaToken('');
    } catch { toast.error('Invalid MFA token'); }
    finally { setMfaLoading(false); }
  };

  const TABS = [
    { key: 'profile',       label: 'Profile',       icon: User },
    { key: 'password',      label: 'Password',      icon: Lock },
    { key: 'mfa',           label: 'Two-Factor',    icon: Shield },
    { key: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setActiveTab(key as any)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === key ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}>
            <Icon className="w-3 h-3" />{label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="card space-y-5">
          <h2 className="font-semibold text-slate-900">Account Profile</h2>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary font-bold text-2xl">
              {(user?.patient?.name || user?.doctor?.name || user?.email || 'U')[0].toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-slate-900">{user?.patient?.name || user?.doctor?.name || user?.staff?.name || user?.email}</p>
              <p className="text-sm text-slate-400">{user?.email}</p>
              <span className="badge bg-primary/10 text-primary text-xs mt-1">{user?.role}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs text-slate-400 mb-1">User ID</p>
              <p className="font-mono text-xs text-slate-600 break-all">{user?.id}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs text-slate-400 mb-1">MFA Status</p>
              <div className="flex items-center gap-1.5">
                {user?.mfaEnabled
                  ? <><CheckCircle className="w-4 h-4 text-green-500" /><span className="text-sm font-medium text-green-600">Enabled</span></>
                  : <><Shield className="w-4 h-4 text-slate-400" /><span className="text-sm text-slate-500">Not enabled</span></>
                }
              </div>
            </div>
          </div>
          {user?.patient && (
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Patient Info</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-slate-400">Patient ID</p><p className="font-mono font-medium">{user.patient.patientUid}</p></div>
                <div><p className="text-slate-400">Phone</p><p className="font-medium">{user.patient.phone}</p></div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <div className="card">
          <h2 className="font-semibold text-slate-900 mb-5">Change Password</h2>
          <form onSubmit={handlePwd(onPasswordChange)} className="space-y-4 max-w-sm">
            <div>
              <label className="label">Current Password</label>
              <div className="relative">
                <input type={showCurrent ? 'text' : 'password'} className="input pr-10" {...register('currentPassword', { required: true })} />
                <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="label">New Password</label>
              <div className="relative">
                <input type={showNew ? 'text' : 'password'} className="input pr-10" {...register('newPassword', { required: true, minLength: 6 })} />
                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" className="input" {...register('confirmPassword', { required: true })} />
            </div>
            <button type="submit" disabled={pwdSubmitting} className="btn-primary">
              {pwdSubmitting ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>
      )}

      {/* MFA Tab */}
      {activeTab === 'mfa' && (
        <div className="card space-y-5">
          <div>
            <h2 className="font-semibold text-slate-900">Two-Factor Authentication</h2>
            <p className="text-sm text-slate-500 mt-1">Add an extra layer of security with an authenticator app</p>
          </div>
          {user?.mfaEnabled ? (
            <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-100 rounded-xl">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              <div>
                <p className="font-medium text-green-800">Two-factor authentication is enabled</p>
                <p className="text-xs text-green-600">Your account is protected with TOTP</p>
              </div>
            </div>
          ) : mfaSetup ? (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-xl">
                <p className="text-sm font-medium text-slate-700 mb-2">1. Scan this QR code with your authenticator app</p>
                <img src={mfaSetup.qrCode} alt="QR Code" className="w-48 h-48 mx-auto" />
              </div>
              <div className="p-4 bg-slate-50 rounded-xl">
                <p className="text-sm font-medium text-slate-700 mb-1">Or enter manually:</p>
                <p className="font-mono text-sm bg-white border border-slate-200 rounded-lg p-2 break-all">{mfaSetup.secret}</p>
              </div>
              <div>
                <label className="label">2. Enter the 6-digit code from your app</label>
                <div className="flex gap-3">
                  <input type="text" className="input w-40 font-mono text-center text-lg tracking-widest" maxLength={6} placeholder="000000" value={mfaToken} onChange={e => setMfaToken(e.target.value)} />
                  <button onClick={verifyMfa} disabled={mfaLoading || mfaToken.length !== 6} className="btn-primary">
                    {mfaLoading ? 'Verifying…' : 'Verify & Enable'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm text-slate-500 mb-4">Two-factor authentication is not enabled. Enable it to protect your account.</p>
              <button onClick={setupMfa} disabled={mfaLoading} className="btn-primary">
                <Shield className="w-4 h-4" />
                {mfaLoading ? 'Setting up…' : 'Setup Two-Factor Authentication'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="card space-y-5">
          <h2 className="font-semibold text-slate-900">Notification Preferences</h2>
          <div className="space-y-4">
            {[
              { label: 'Appointment reminders', desc: 'Get notified 1 hour before appointments', default: true },
              { label: 'Lab report ready',       desc: 'Notified when lab results are uploaded',  default: true },
              { label: 'Follow-up reminders',    desc: 'Reminder 1 day before follow-up date',    default: true },
              { label: 'Billing updates',        desc: 'Invoice and payment notifications',        default: false },
              { label: 'SMS alerts',             desc: 'Receive SMS in addition to email',         default: false },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-slate-800">{item.label}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked={item.default} className="sr-only peer" />
                  <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:bg-primary peer-focus:ring-2 peer-focus:ring-primary/20 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
                </label>
              </div>
            ))}
          </div>
          <button className="btn-primary" onClick={() => toast.success('Preferences saved')}>Save Preferences</button>
        </div>
      )}
    </div>
  );
}
