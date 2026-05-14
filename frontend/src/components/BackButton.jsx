import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useI18n } from '../lib/i18n';

export default function BackButton({ to }) {
  const nav = useNavigate();
  const { t, dir } = useI18n();
  const Icon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  return (
    <button onClick={() => to ? nav(to) : nav(-1)}
      className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4" data-testid="back-button">
      <Icon className="w-4 h-4" />
      {t('common.back')}
    </button>
  );
}
