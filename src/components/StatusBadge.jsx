import React from 'react';
import { useApp } from '../context/AppContext';

const STATUS_STYLES = {
  Submitted: 'bg-slate-100 text-slate-700 border-slate-300',
  'Under Review': 'bg-amber-50 text-amber-800 border-amber-300',
  Assigned: 'bg-blue-50 text-blue-800 border-blue-300',
  'In Progress': 'bg-indigo-50 text-indigo-800 border-indigo-300',
  Resolved: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  Rejected: 'bg-rose-50 text-rose-800 border-rose-300',
};

export function StatusBadge({ status }) {
  const { t } = useApp();
  const style = STATUS_STYLES[status] || STATUS_STYLES.Submitted;
  const label = t.statuses[status] || status;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const styles = {
    High: 'bg-rose-100 text-rose-800',
    Medium: 'bg-amber-100 text-amber-800',
    Low: 'bg-emerald-100 text-emerald-800',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
        styles[priority] || styles.Medium
      }`}
    >
      {priority || 'Medium'}
    </span>
  );
}
