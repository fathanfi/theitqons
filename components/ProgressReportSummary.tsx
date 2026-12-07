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

interface ClassGroup {
  className: string;
  rows: ProgressSummaryRow[];
}

function groupByClass(rows: ProgressSummaryRow[]): ClassGroup[] {
  const map = new Map<string, ProgressSummaryRow[]>();
  rows.forEach(row => {
    const list = map.get(row.className) ?? [];
    list.push(row);
    map.set(row.className, list);
  });
  return Array.from(map.entries())
    .map(([className, classRows]) => ({ className, rows: classRows }))
    .sort((a, b) => a.className.localeCompare(b.className, undefined, { numeric: true, sensitivity: 'base' }));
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

  groupByClass(rows).forEach(({ className, rows: classRows }) => {
    lines.push(`*${className}*`);
    classRows.forEach((row, index) => {
      lines.push(`${index + 1}. ${row.groupName}/${row.teacherName}`);
      lines.push(`Semester 1: ${row.semester1}%/100% ${textBar(row.semester1)}`);
      lines.push(`Semester 2: ${row.semester2}%/100% ${textBar(row.semester2)}`);
    });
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
    <div className="flex items-center gap-2">
      <span className="w-6 shrink-0 text-xs text-gray-500">{label}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
        <div
          className={`h-full rounded-full transition-all ${barColor(percentage)}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="w-16 shrink-0 text-right text-xs font-medium text-gray-800">{percentage}%/100%</span>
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
      <div className="mb-3 flex items-center justify-between gap-4">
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

      <div className="mb-4 flex flex-wrap gap-x-6 gap-y-1 rounded-md bg-gray-50 px-4 py-2 text-sm text-gray-800">
        <div>Total Groups: {totalGroups}</div>
        <div>Total Teacher: {totalTeachers}</div>
        <div>Total Santri: {totalStudents}</div>
      </div>

      <div className="space-y-4">
        {groupByClass(rows).map(({ className, rows: classRows }) => (
          <div key={className}>
            <h3 className="mb-2 border-b border-gray-200 pb-1 text-sm font-semibold uppercase tracking-wide text-indigo-700">
              {className}
            </h3>
            <div className="grid grid-cols-1 gap-x-6 gap-y-3 md:grid-cols-2 xl:grid-cols-3">
              {classRows.map((row, index) => (
                <div key={row.id} className="text-sm text-gray-700">
                  <div className="mb-1 truncate font-medium text-gray-900" title={`${row.groupName}/${row.teacherName}`}>
                    {index + 1}. {row.groupName}/{row.teacherName}
                  </div>
                  <div className="space-y-1 pl-4">
                    <ProgressBar label="S1" percentage={row.semester1} />
                    <ProgressBar label="S2" percentage={row.semester2} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
