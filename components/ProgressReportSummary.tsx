'use client';

import { useState } from 'react';
import { CheckIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline';

export interface ProgressSummaryRow {
  id: string;
  groupName: string;
  className: string;
  teacherName: string;
  semester1: number;
  semester2: number;
}

interface ProgressReportSummaryProps {
  totalGroups: number;
  totalTeachers: number;
  totalStudents: number;
  rows: ProgressSummaryRow[];
}

const BAR_LENGTH = 10;

function textBar(percentage: number): string {
  const filled = Math.round((percentage / 100) * BAR_LENGTH);
  return '▓'.repeat(filled) + '░'.repeat(BAR_LENGTH - filled);
}

function barColor(percentage: number): string {
  if (percentage >= 100) return 'bg-green-500';
  if (percentage >= 50) return 'bg-blue-500';
  if (percentage > 0) return 'bg-yellow-500';
  return 'bg-gray-300';
}

export function buildSummaryText({ totalGroups, totalTeachers, totalStudents, rows }: ProgressReportSummaryProps): string {
  const lines: string[] = [
    '*Progress Report Summary*',
    '',
    `Total Groups: ${totalGroups}`,
    `Total Teacher: ${totalTeachers}`,
    `Total Santri: ${totalStudents}`,
    '',
  ];

  rows.forEach((row, index) => {
    lines.push(`${index + 1}. ${row.groupName}/${row.className}/${row.teacherName}`);
    lines.push(`Semester 1: ${row.semester1}%/100% ${textBar(row.semester1)}`);
    lines.push(`Semester 2: ${row.semester2}%/100% ${textBar(row.semester2)}`);
    lines.push('');
  });

  return lines.join('\n').trimEnd();
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to legacy copy
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function ProgressBar({ label, percentage }: { label: string; percentage: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-24 shrink-0 text-sm text-gray-600">{label}</span>
      <span className="w-20 shrink-0 text-sm font-medium text-gray-800">{percentage}%/100%</span>
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-gray-200">
        <div
          className={`h-full rounded-full transition-all ${barColor(percentage)}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function ProgressReportSummary(props: ProgressReportSummaryProps) {
  const { totalGroups, totalTeachers, totalStudents, rows } = props;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(buildSummaryText(props));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="mt-8 rounded-lg bg-white p-6 shadow-lg">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-900">Progress Report Summary</h2>
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            copied ? 'bg-green-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {copied ? <CheckIcon className="h-4 w-4" /> : <ClipboardDocumentIcon className="h-4 w-4" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      <div className="mb-4 rounded-md bg-gray-50 p-4 text-base text-gray-800">
        <div>Total Groups: {totalGroups}</div>
        <div>Total Teacher: {totalTeachers}</div>
        <div>Total Santri: {totalStudents}</div>
      </div>

      <div className="space-y-4">
        {rows.map((row, index) => (
          <div key={row.id} className="text-base text-gray-700">
            <div className="mb-1 font-medium text-gray-900">
              {index + 1}. {row.groupName}/{row.className}/{row.teacherName}
            </div>
            <div className="space-y-1 pl-5">
              <ProgressBar label="Semester 1" percentage={row.semester1} />
              <ProgressBar label="Semester 2" percentage={row.semester2} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
