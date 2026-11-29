import { useMemo, useState } from 'react';
import { Check, Copy, Search, X } from 'lucide-react';
import type { ErrorCodeRow } from '../types/support';
import { copyToClipboard, matchesQuery } from '../utils/textSearch';

interface ErrorCodeTableProps {
  codes: ErrorCodeRow[];
}

const GROUPS: { id: 'all' | ErrorCodeRow['group']; label: string }[] = [
  { id: 'all', label: 'Tất cả mã lỗi' },
  { id: 'shield', label: 'VietinBank Shield' },
  { id: 'restriction', label: 'Mã hạn chế eKYC' },
  { id: 'vcoms', label: 'Giải ngân 24/7 (VCOMS)' },
  { id: 'core-app', label: 'Core & iPay' },
  { id: 'ekyc', label: 'Mã lỗi eKYC (Phụ lục 03)' },
  { id: 'efast', label: 'VietinBank eFAST' },
];

export function ErrorCodeTable({ codes }: ErrorCodeTableProps) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<'all' | ErrorCodeRow['group']>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return codes.filter((row) => {
      if (group !== 'all' && row.group !== group) return false;
      return matchesQuery(query, [
        row.code,
        row.groupLabel,
        row.meaning,
        row.action,
        row.handler,
      ]);
    });
  }, [codes, group, query]);

  const handleCopy = async (code: string) => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopiedCode(code);
      setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 1500);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Bảng tra cứu Mã lỗi kỹ thuật &amp; Trạng thái
            </h1>
            <p className="text-sm text-slate-600">
              Tổng hợp đầy đủ mã lỗi VietinBank Shield, Phụ lục 03 eKYC, mã hạn chế CIF/eKYC,
              trạng thái điện 24/7 VCOMS và mã lỗi Core/eFAST.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
            Hiển thị {filtered.length} / {codes.length} mã
          </span>
        </div>

        {/* Search & Group Filter */}
        <div className="space-y-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nhập mã lỗi cần tra: ví dụ MBS002, VAL-NFC-65, 013, CA, SVC-EXISTS-29, 2060..."
              aria-label="Tìm mã lỗi kỹ thuật"
              className="w-full h-11 pl-10 pr-10 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0072CE]/25 focus:border-[#0072CE]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Xóa tìm kiếm mã lỗi"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {GROUPS.map((g) => {
              const isActive = group === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGroup(g.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    isActive
                      ? 'bg-[#003B73] text-white border-[#003B73]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {g.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* High-density tabular grid */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-900">
              Không có mã lỗi nào khớp với từ khóa &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setGroup('all');
              }}
              className="text-xs font-semibold text-[#0072CE] hover:underline cursor-pointer"
            >
              Xem toàn bộ bảng mã lỗi
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Mã lỗi / Trạng thái</th>
                  <th className="py-3 px-4 whitespace-nowrap">Phân hệ</th>
                  <th className="py-3 px-4">Ý nghĩa / Nguyên nhân</th>
                  <th className="py-3 px-4">Hướng xử lý nhanh</th>
                  <th className="py-3 px-4 whitespace-nowrap">Đầu mối</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((row) => (
                  <tr key={row.code} className="hover:bg-slate-50/80 transition-colors align-top">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <code className="font-mono text-xs font-semibold text-[#003B73]">
                          {row.code}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopy(row.code)}
                          title="Sao chép mã lỗi"
                          aria-label={`Sao chép mã ${row.code}`}
                          className="text-slate-400 hover:text-[#0072CE] p-1 cursor-pointer"
                        >
                          {copiedCode === row.code ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-500">
                      {row.groupLabel}
                    </td>
                    <td className="py-3 px-4 text-slate-800 leading-relaxed min-w-[240px]">
                      {row.meaning}
                    </td>
                    <td className="py-3 px-4 text-slate-600 leading-relaxed min-w-[260px]">
                      {row.action}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs font-medium text-slate-700">
                      {row.handler}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
