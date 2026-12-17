import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { X, Bell, BellOff, User } from 'lucide-react';
import toast from 'react-hot-toast';

interface ProfileModalProps {
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ onClose }) => {
  const { profile, updateProfile } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    profile?.notificationsEnabled ?? true
  );

  const handleToggleNotifications = async () => {
    const newValue = !notificationsEnabled;
    setNotificationsEnabled(newValue);
    await updateProfile({ notificationsEnabled: newValue });
    toast.success(`Notifications ${newValue ? 'enabled' : 'disabled'}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 relative animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <X size={24} />
        </button>

        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <User className="text-indigo-500" />
          Profile
        </h2>

        <div className="space-y-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
            <p className="text-sm text-slate-500 dark:text-slate-400">Email</p>
            <p className="text-lg font-medium text-slate-900 dark:text-white">{profile?.email}</p>
          </div>

          <button
            onClick={handleToggleNotifications}
            className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
          >
            <div className="flex items-center gap-3">
              {notificationsEnabled ? (
                <Bell className="text-indigo-500" />
              ) : (
                <BellOff className="text-slate-400" />
              )}
              <span className="font-medium text-slate-900 dark:text-white">Daily Reminders</span>
            </div>
            <div
              className={`w-12 h-6 rounded-full transition-colors ${
                notificationsEnabled ? 'bg-indigo-500' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  notificationsEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
