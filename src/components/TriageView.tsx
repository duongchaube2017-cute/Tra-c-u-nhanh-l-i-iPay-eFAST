import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  Search,
  ShieldAlert,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import type {
  ErrorCase,
  ResolutionLevel,
  ServiceChannel,
  StaffRole,
} from '../types/support';
import { copyToClipboard, matchesQuery } from '../utils/textSearch';

interface TriageViewProps {
  roles: { id: StaffRole; label: string }[];
  channels: { id: ServiceChannel; label: string }[];
  errorCases: ErrorCase[];
  hotline: string;
}

function getResolutionIcon(level: ResolutionLevel) {
  switch (level) {
    case 'customer':
      return <UserCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />;
    case 'counter':
      return <Wrench className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />;
    case 'itd-bss':
      return <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />;
  }
}

function getResolutionTextColor(level: ResolutionLevel) {
  switch (level) {
    case 'customer':
      return 'text-emerald-700';
    case 'counter':
      return 'text-amber-700';
    case 'itd-bss':
      return 'text-rose-700';
  }
}

export function TriageView({
  roles,
  channels,
  errorCases,
  hotline,
}: TriageViewProps) {
  const [query, setQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<StaffRole>('all');
  const [selectedChannel, setSelectedChannel] = useState<ServiceChannel>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(errorCases[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, number[]>>({});
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('vtb_support_bookmarks');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('vtb_support_bookmarks', JSON.stringify(bookmarks));
    } catch {
      // Ignore storage errors in restricted iframes
    }
  }, [bookmarks]);

  const filteredCases = useMemo(() => {
    return errorCases.filter((item) => {
      if (selectedRole !== 'all' && !item.roles.includes(selectedRole)) {
        return false;
      }
      if (selectedChannel !== 'all' && item.channel !== selectedChannel) {
        return false;
      }
      if (onlyBookmarked && !bookmarks.includes(item.id)) {
        return false;
      }
      return matchesQuery(query, [
        item.code,
        item.title,
        item.errorMessage,
        item.reality,
        item.rootCause,
        item.channelLabel,
        item.advisoryNote,
        item.customerScript,
        ...item.steps,
        ...item.systems,
      ]);
    });
  }, [errorCases, selectedRole, selectedChannel, onlyBookmarked, bookmarks, query]);

  const activeCase = useMemo(() => {
    return (
      filteredCases.find((item) => item.id === selectedId) ??
      filteredCases[0] ??
      null
    );
  }, [filteredCases, selectedId]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleStep = (caseId: string, stepIndex: number) => {
    setCheckedSteps((prev) => {
      const current = prev[caseId] ?? [];
      const updated = current.includes(stepIndex)
        ? current.filter((i) => i !== stepIndex)
        : [...current, stepIndex];
      return { ...prev, [caseId]: updated };
    });
  };

  const resetCaseSteps = (caseId: string) => {
    setCheckedSteps((prev) => ({ ...prev, [caseId]: [] }));
  };

  const handleCopyScript = async (caseItem: ErrorCase) => {
    const ok = await copyToClipboard(caseItem.customerScript);
    if (ok) {
      setCopiedId(caseItem.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === caseItem.id ? null : prev));
      }, 2000);
    }
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedRole('all');
    setSelectedChannel('all');
    setOnlyBookmarked(false);
  };

  return (
    <div className="space-y-6">
      {/* Search & Triage Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-[#0072CE]">
              Hệ thống hỗ trợ nghiệp vụ tại Quầy, Tín dụng &amp; Tổng đài
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Tra cứu nhanh lỗi iPay &amp; eFAST
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Nhập mã lỗi, câu thông báo trên màn hình khách hàng hoặc triệu chứng để xem
              nguyên nhân, quy trình xử lý nội bộ và sao chép mẫu tư vấn chuẩn.
            </p>
          </div>
          <div className="text-xs sm:text-sm text-slate-600 tabular-nums shrink-0">
            Tổng đài hỗ trợ: <strong className="font-semibold text-slate-900">{hotline}</strong>
            <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
            <span>{errorCases.length} kịch bản chuẩn hóa</span>
          </div>
        </div>

        {/* Search Input + Quick Bookmark Filter */}
        <div className="pt-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm mã lỗi hoặc thông báo: ví dụ MBS002, 2060, 013, MAXDRCT, U1, eFAST, không hỗ trợ NFC... (nhấn /)"
                aria-label="Tìm kiếm lỗi iPay và eFAST"
                className="w-full h-11 pl-10 pr-10 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0072CE]/25 focus:border-[#0072CE] transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOnlyBookmarked((prev) => !prev)}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyBookmarked
                  ? 'bg-[#003B73] text-white border-[#003B73]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-4 h-4" aria-hidden="true" />
              <span>Đã ghim ({bookmarks.length})</span>
            </button>
          </div>

          {/* Role Filter Segmented Control */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <span className="text-xs font-medium text-slate-500 shrink-0">
              Bộ phận xử lý:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {roles.map((role) => {
                const isActive = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#003B73] text-white'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    }`}
                  >
                    {role.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Service Channel Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <span className="text-xs font-medium text-slate-500 shrink-0">
              Nhóm nghiệp vụ:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {channels.map((ch) => {
                const isActive = selectedChannel === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChannel(ch.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      isActive
                        ? 'bg-sky-50 text-[#003B73] border-[#0072CE] font-semibold'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {ch.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Master-Detail Split Workspace */}
      {filteredCases.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">
            Không tìm thấy kịch bản lỗi phù hợp
          </p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Hãy thử tìm bằng từ khóa ngắn hơn (ví dụ: &quot;NFC&quot;, &quot;2060&quot;,
            &quot;013&quot;, &quot;Soft OTP&quot;) hoặc đặt lại bộ lọc để xem toàn bộ danh sách.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#003B73] hover:bg-[#002B54] rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Đặt lại bộ lọc</span>
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Matching Error List */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between text-xs text-slate-600">
              <span className="font-medium">
                Kết quả phù hợp ({filteredCases.length})
              </span>
              <span>Chọn tình huống để xem hướng dẫn</span>
            </div>
            <div className="divide-y divide-slate-200 max-h-[760px] overflow-y-auto">
              {filteredCases.map((item) => {
                const isSelected = activeCase?.id === item.id;
                const isBookmarked = bookmarks.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-sky-50/70' : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className="w-full text-left p-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0072CE]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono font-medium text-[#003B73] truncate">
                              {item.code}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{item.channelLabel}</span>
                          </div>
                          <h2
                            className={`text-sm font-semibold leading-snug ${
                              isSelected ? 'text-[#003B73]' : 'text-slate-900'
                            }`}
                          >
                            {item.title}
                          </h2>
                          <div className="flex items-center gap-1.5 text-xs pt-0.5">
                            {getResolutionIcon(item.resolutionLevel)}
                            <span className={`font-medium ${getResolutionTextColor(item.resolutionLevel)}`}>
                              {item.resolutionLabel}
                            </span>
                            {isBookmarked && (
                              <>
                                <span className="text-slate-300" aria-hidden="true">·</span>
                                <span className="text-slate-500">Đã ghim</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Operational Runbook & Script */}
          {activeCase && (
            <article className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6 lg:sticky lg:top-20">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-[#003B73]">
                      {activeCase.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCase.channelLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCase.referenceDoc}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight [text-wrap:balance]">
                    {activeCase.title}
                  </h2>
                  <div className="flex items-center gap-2 text-xs">
                    {getResolutionIcon(activeCase.resolutionLevel)}
                    <span className={`font-semibold ${getResolutionTextColor(activeCase.resolutionLevel)}`}>
                      Hướng xử lý: {activeCase.resolutionLabel}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="text-slate-600">
                      Hệ thống: {activeCase.systems.join(', ')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleBookmark(activeCase.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    bookmarks.includes(activeCase.id)
                      ? 'bg-[#003B73] text-white border-[#003B73]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{bookmarks.includes(activeCase.id) ? 'Đã ghim' : 'Ghim lỗi này'}</span>
                </button>
              </div>

              {/* Exact Error Banner */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500">
                  Thông báo lỗi hiển thị trên màn hình khách hàng
                </h3>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs sm:text-sm text-slate-800 leading-relaxed">
                  {activeCase.errorMessage}
                </div>
                {activeCase.sampleImage && (
                  <details className="pt-1">
                    <summary className="text-xs font-medium text-[#0072CE] hover:underline cursor-pointer select-none">
                      Xem ảnh chụp màn hình lỗi thực tế minh họa
                    </summary>
                    <div className="mt-2.5 p-2 bg-slate-50 border border-slate-200 rounded-lg inline-block">
                      <img
                        src={activeCase.sampleImage}
                        alt={`Ảnh minh họa lỗi ${activeCase.title}`}
                        referrerPolicy="no-referrer"
                        className="max-h-80 w-auto rounded object-contain"
                      />
                    </div>
                  </details>
                )}
              </div>

              {/* Reality & Root Cause */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Thực trạng ghi nhận
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {activeCase.reality}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Đánh giá &amp; Nguyên nhân gốc
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {activeCase.rootCause}
                  </p>
                </div>
              </div>

              {/* Interactive Step-by-Step Checklist */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Quy trình xử lý từng bước (Tick chọn khi thực hiện)
                  </h3>
                  {(checkedSteps[activeCase.id]?.length ?? 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => resetCaseSteps(activeCase.id)}
                      className="text-xs font-medium text-[#0072CE] hover:underline cursor-pointer"
                    >
                      Bỏ tích toàn bộ
                    </button>
                  )}
                </div>
                <ol className="space-y-2.5">
                  {activeCase.steps.map((step, idx) => {
                    const isChecked = (checkedSteps[activeCase.id] ?? []).includes(idx);
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => toggleStep(activeCase.id, idx)}
                          className={`w-full text-left flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                            isChecked
                              ? 'bg-emerald-50/60 border-emerald-200 text-slate-500'
                              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center text-xs font-mono font-semibold shrink-0 ${
                              isChecked
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {isChecked ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                          </span>
                          <span
                            className={`text-sm leading-relaxed ${
                              isChecked ? 'line-through' : ''
                            }`}
                          >
                            {step}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Critical Advisory Note */}
              <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200 flex items-start gap-3">
                <AlertTriangle
                  className="w-4 h-4 text-amber-700 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h3 className="text-xs font-semibold text-amber-900">
                    Lưu ý tư vấn quan trọng dành cho cán bộ
                  </h3>
                  <p className="text-sm text-amber-900/90 leading-relaxed">
                    {activeCase.advisoryNote}
                  </p>
                </div>
              </div>

              {/* Copyable Customer Script */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Mẫu câu tư vấn nhanh gửi khách hàng
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopyScript(activeCase)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      copiedId === activeCase.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0072CE] hover:bg-[#005EA8] text-white'
                    }`}
                  >
                    {copiedId === activeCase.id ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Đã sao chép mẫu</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Sao chép mẫu tư vấn</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed">
                  &ldquo;{activeCase.customerScript}&rdquo;
                </p>
              </div>

              {/* Escalation Contact Footer */}
              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Đầu mối chuyển xử lý tiếp:{' '}
                  <strong className="font-semibold text-slate-800">
                    {activeCase.escalationContact}
                  </strong>
                </span>
                <span>Tổng đài hỗ trợ: {hotline}</span>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
