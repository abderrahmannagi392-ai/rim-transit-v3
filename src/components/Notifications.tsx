/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bell, ShieldAlert, CheckCircle, Info, Trash2, Eye } from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationsProps {
  notifications: AppNotification[];
  onMarkRead: (id: string) => void;
  onClearAll: () => void;
}

export default function Notifications({ notifications, onMarkRead, onClearAll }: NotificationsProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-emerald-600" />;
      case 'alert':
        return <ShieldAlert className="w-5 h-5 text-amber-600" />;
      default:
        return <Info className="w-5 h-5 text-sky-600" />;
    }
  };

  return (
    <div className="pb-10 font-sans" dir="rtl">
      <div className="max-w-4xl mx-auto px-4 mt-4">
        
        {/* Banner */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-rim-green/10 flex items-center justify-center text-rim-green">
              <Bell className="w-5 h-5 animate-[swing_1s_ease-out_infinite_alternate]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-rim-green font-sans">تنبيهات السفر والرحلات</h2>
              <p className="text-xs text-on-surface-variant font-medium">ابق على إطلاع دائم بمواعيد انطلاق الحافلات والعروض الإرشادية المميزة</p>
            </div>
          </div>

          {notifications.length > 0 && (
            <button
              onClick={onClearAll}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-600 font-bold bg-red-50 border border-red-200 rounded-full hover:bg-red-100 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>مسح الكل</span>
            </button>
          )}
        </div>

        {/* List notifications */}
        {notifications.length === 0 ? (
          <div className="bg-white border border-rim-gray rounded-2xl p-10 text-center space-y-4">
            <Bell className="w-12 h-12 text-on-surface-variant/40 mx-auto" />
            <h3 className="font-bold text-on-surface">صندوق الإشعارات فارغ</h3>
            <p className="text-xs text-on-surface-variant">لا توجد تنبيهات جديدة مسجلة في الوقت الحالي</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((not) => (
              <div
                key={not.id}
                onClick={() => onMarkRead(not.id)}
                className={`p-4 bg-white border rounded-2xl flex gap-4 items-start shadow-xs transition-colors hover:bg-rim-bg/30 cursor-pointer ${
                  not.read ? 'border-rim-gray opacity-75' : 'border-rim-green/45 ring-1 ring-rim-green/10'
                }`}
              >
                {/* Visual marker */}
                <div className="p-2.5 bg-rim-bg rounded-full mt-0.5 shrink-0">
                  {getIcon(not.type)}
                </div>

                {/* Body details */}
                <div className="flex-grow space-y-1">
                  <div className="flex justify-between items-baseline">
                    <h4 className="font-extrabold text-sm text-on-surface text-right font-sans">
                      {not.title}
                    </h4>
                    {!not.read && (
                      <span className="w-2 h-2 bg-rim-green rounded-full shrink-0"></span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {not.body}
                  </p>
                  <p className="text-[10px] text-on-surface-variant/70 font-semibold pt-1">{not.time}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes swing {
          0% { transform: rotate(0); }
          100% { transform: rotate(10deg); }
        }
      `}</style>
    </div>
  );
}
