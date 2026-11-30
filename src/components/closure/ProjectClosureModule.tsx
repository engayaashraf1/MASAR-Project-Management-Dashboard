import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Percent,
  Plus,
  Edit3,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
  Download,
  X,
  Save,
  AlertTriangle,
  Calendar,
  FolderPlus,
  CheckSquare,
  Square,
  ChevronsDownUp,
  ChevronsUpDown,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import {
  ClosureItemStatus,
  formatClosureDate,
  INITIAL_LESSONS_LEARNED_CATEGORIES,
  INITIAL_PROJECT_CLOSURE_ITEMS,
  LessonCategory,
  LessonEntry,
  OFFICIAL_CLOSURE_PDF_FILENAME,
  OFFICIAL_CLOSURE_PDF_URL,
  ProjectClosureItem,
} from '../../data/officialProjectClosure';

const CLOSURE_STORAGE_KEY = 'masar_project_closure_items_v1';
const LESSONS_STORAGE_KEY = 'masar_lessons_learned_categories_v1';

type ActiveSectionFilter = 'all' | 'closure' | 'lessons';

function normalizeClosureStatus(status: unknown): ClosureItemStatus {
  return status === 'Pending' ? 'Pending' : 'Completed';
}

function getLessonLabelStyle(label: string): string {
  const upper = label.trim().toUpperCase();
  if (upper === 'START') {
    return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  }
  if (upper === 'STOP') {
    return 'bg-rose-50 text-rose-700 border border-rose-200';
  }
  if (upper === 'CONTINUE') {
    return 'bg-blue-50 text-blue-700 border border-blue-200';
  }
  return 'bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1]';
}

export const ProjectClosureModule: React.FC = () => {
  const { teamMembers } = useProject();

  // Persistent Project Closure Record state
  const [closureItems, setClosureItems] = useState<ProjectClosureItem[]>(() => {
    try {
      const saved = localStorage.getItem(CLOSURE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((item, idx) => ({
            id: String(item?.id || `CR-${idx + 1}`),
            title: String(item?.title || ''),
            evidence: String(item?.evidence || ''),
            owner: String(item?.owner || ''),
            ownerRole: item?.ownerRole ? String(item.ownerRole) : undefined,
            date: String(item?.date || ''),
            status: normalizeClosureStatus(item?.status),
          }));
        }
      }
    } catch {
      // Fallback to PDF source of truth
    }
    return INITIAL_PROJECT_CLOSURE_ITEMS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(CLOSURE_STORAGE_KEY, JSON.stringify(closureItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [closureItems]);

  // Persistent Lessons Learned state
  const [lessonCategories, setLessonCategories] = useState<LessonCategory[]>(() => {
    try {
      const saved = localStorage.getItem(LESSONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Fallback to PDF source of truth
    }
    return INITIAL_LESSONS_LEARNED_CATEGORIES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify(lessonCategories));
    } catch {
      // Ignore storage quota errors
    }
  }, [lessonCategories]);

  // UI View & Expand/Collapse state
  const [sectionView, setSectionView] = useState<ActiveSectionFilter>('all');
  const [closureStatusFilter, setClosureStatusFilter] = useState<'ALL' | ClosureItemStatus>('ALL');
  const [collapsedClosureIds, setCollapsedClosureIds] = useState<Record<string, boolean>>({});
  const [collapsedCategoryIds, setCollapsedCategoryIds] = useState<Record<string, boolean>>({});

  // PDF Preview Modal
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

  // Closure Item Add/Edit Modal
  const [isClosureModalOpen, setIsClosureModalOpen] = useState(false);
  const [editingClosureId, setEditingClosureId] = useState<string | null>(null);
  const [closureForm, setClosureForm] = useState<{
    title: string;
    evidence: string;
    owner: string;
    ownerRole: string;
    date: string;
    status: ClosureItemStatus;
  }>({
    title: '',
    evidence: '',
    owner: teamMembers[0]?.name || 'Aya Ashraf',
    ownerRole: teamMembers[0]?.role || 'Project Manager',
    date: '2027-12-31',
    status: 'Pending',
  });
  const [closureFormError, setClosureFormError] = useState('');

  // Closure Item Delete Modal
  const [deletingClosureItem, setDeletingClosureItem] = useState<ProjectClosureItem | null>(null);

  // Category Add/Rename Modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryTitleInput, setCategoryTitleInput] = useState('');
  const [categoryFormError, setCategoryFormError] = useState('');

  // Category Delete Modal
  const [deletingCategory, setDeletingCategory] = useState<LessonCategory | null>(null);

  // Lesson Add/Edit Modal
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [targetCategoryId, setTargetCategoryId] = useState<string>('');
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonForm, setLessonForm] = useState<{ label: string; description: string }>({
    label: '',
    description: '',
  });
  const [lessonFormError, setLessonFormError] = useState('');

  // Lesson Delete Modal
  const [deletingLesson, setDeletingLesson] = useState<{
    categoryId: string;
    lesson: LessonEntry;
  } | null>(null);

  // Escape handler for modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPdfPreviewOpen) setIsPdfPreviewOpen(false);
        else if (deletingLesson) setDeletingLesson(null);
        else if (deletingCategory) setDeletingCategory(null);
        else if (deletingClosureItem) setDeletingClosureItem(null);
        else if (isLessonModalOpen) setIsLessonModalOpen(false);
        else if (isCategoryModalOpen) setIsCategoryModalOpen(false);
        else if (isClosureModalOpen) setIsClosureModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isPdfPreviewOpen,
    deletingLesson,
    deletingCategory,
    deletingClosureItem,
    isLessonModalOpen,
    isCategoryModalOpen,
    isClosureModalOpen,
  ]);

  // Closure Summary Metrics (dynamically calculated)
  const closureSummary = useMemo(() => {
    const total = closureItems.length;
    const completed = closureItems.filter((item) => item.status === 'Completed').length;
    const pending = closureItems.filter((item) => item.status === 'Pending').length;
    const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, completionPercentage };
  }, [closureItems]);

  const totalLessonsCount = useMemo(
    () => lessonCategories.reduce((sum, cat) => sum + cat.lessons.length, 0),
    [lessonCategories]
  );

  const visibleClosureItems = useMemo(() => {
    if (closureStatusFilter === 'ALL') return closureItems;
    return closureItems.filter((item) => item.status === closureStatusFilter);
  }, [closureItems, closureStatusFilter]);

  const getMemberByName = (name: string) =>
    teamMembers.find((m) => m.name.toLowerCase() === name.trim().toLowerCase());

  const closureOwnerOptions = useMemo(() => {
    const names = teamMembers.map((m) => m.name);
    if (closureForm.owner && !names.includes(closureForm.owner)) {
      return [...names, closureForm.owner];
    }
    return names;
  }, [teamMembers, closureForm.owner]);

  // Closure Item Handlers
  const handleToggleClosureStatus = (id: string) => {
    setClosureItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'Completed' ? 'Pending' : 'Completed' }
          : item
      )
    );
  };

  const handleOpenAddClosureModal = () => {
    const defaultMember =
      teamMembers.find((m) => m.systemRole === 'project_manager') || teamMembers[0];
    setEditingClosureId(null);
    setClosureForm({
      title: '',
      evidence: '',
      owner: defaultMember?.name || 'Aya Ashraf',
      ownerRole: defaultMember?.role || 'Project Manager',
      date: '2027-12-31',
      status: 'Pending',
    });
    setClosureFormError('');
    setIsClosureModalOpen(true);
  };

  const handleOpenEditClosureModal = (item: ProjectClosureItem) => {
    setEditingClosureId(item.id);
    setClosureForm({
      title: item.title,
      evidence: item.evidence,
      owner: item.owner,
      ownerRole: item.ownerRole || getMemberByName(item.owner)?.role || '',
      date: item.date,
      status: item.status,
    });
    setClosureFormError('');
    setIsClosureModalOpen(true);
  };

  const handleSaveClosureForm = (e: React.FormEvent) => {
    e.preventDefault();
    const title = closureForm.title.trim();
    const evidence = closureForm.evidence.trim();
    const owner = closureForm.owner.trim();
    const ownerRole = closureForm.ownerRole.trim();
    const date = closureForm.date.trim();

    if (!title) {
      setClosureFormError('Closure Item title is required.');
      return;
    }
    if (!evidence) {
      setClosureFormError('Evidence / Details is required.');
      return;
    }
    if (!owner) {
      setClosureFormError('Owner is required.');
      return;
    }
    if (!date) {
      setClosureFormError('Date is required.');
      return;
    }

    if (editingClosureId) {
      setClosureItems((prev) =>
        prev.map((item) =>
          item.id === editingClosureId
            ? {
                ...item,
                title,
                evidence,
                owner,
                ownerRole: ownerRole || undefined,
                date,
                status: closureForm.status,
              }
            : item
        )
      );
    } else {
      const newItem: ProjectClosureItem = {
        id: `CR-${Date.now().toString(36)}`,
        title,
        evidence,
        owner,
        ownerRole: ownerRole || undefined,
        date,
        status: closureForm.status,
      };
      setClosureItems((prev) => [...prev, newItem]);
    }

    setIsClosureModalOpen(false);
  };

  const handleConfirmDeleteClosureItem = () => {
    if (!deletingClosureItem) return;
    setClosureItems((prev) => prev.filter((item) => item.id !== deletingClosureItem.id));
    setDeletingClosureItem(null);
  };

  // Category Handlers
  const handleOpenAddCategoryModal = () => {
    setEditingCategoryId(null);
    setCategoryTitleInput('');
    setCategoryFormError('');
    setIsCategoryModalOpen(true);
  };

  const handleOpenRenameCategoryModal = (category: LessonCategory) => {
    setEditingCategoryId(category.id);
    setCategoryTitleInput(category.title);
    setCategoryFormError('');
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategoryForm = (e: React.FormEvent) => {
    e.preventDefault();
    const title = categoryTitleInput.trim();
    if (!title) {
      setCategoryFormError('Category title is required.');
      return;
    }

    if (editingCategoryId) {
      setLessonCategories((prev) =>
        prev.map((cat) => (cat.id === editingCategoryId ? { ...cat, title } : cat))
      );
    } else {
      const newCategory: LessonCategory = {
        id: `LL-CAT-${Date.now().toString(36)}`,
        title,
        lessons: [],
      };
      setLessonCategories((prev) => [...prev, newCategory]);
    }

    setIsCategoryModalOpen(false);
  };

  const handleConfirmDeleteCategory = () => {
    if (!deletingCategory) return;
    setLessonCategories((prev) => prev.filter((cat) => cat.id !== deletingCategory.id));
    setDeletingCategory(null);
  };

  // Lesson Handlers
  const handleOpenAddLessonModal = (categoryId: string) => {
    setTargetCategoryId(categoryId);
    setEditingLessonId(null);
    setLessonForm({ label: '', description: '' });
    setLessonFormError('');
    setIsLessonModalOpen(true);
  };

  const handleOpenEditLessonModal = (categoryId: string, lesson: LessonEntry) => {
    setTargetCategoryId(categoryId);
    setEditingLessonId(lesson.id);
    setLessonForm({ label: lesson.label, description: lesson.description });
    setLessonFormError('');
    setIsLessonModalOpen(true);
  };

  const handleSaveLessonForm = (e: React.FormEvent) => {
    e.preventDefault();
    const label = lessonForm.label.trim();
    const description = lessonForm.description.trim();

    if (!description) {
      setLessonFormError('Lesson description is required.');
      return;
    }

    setLessonCategories((prev) =>
      prev.map((cat) => {
        if (cat.id !== targetCategoryId) return cat;
        if (editingLessonId) {
          return {
            ...cat,
            lessons: cat.lessons.map((l) =>
              l.id === editingLessonId ? { ...l, label, description } : l
            ),
          };
        }
        const newLesson: LessonEntry = {
          id: `LL-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          label,
          description,
        };
        return {
          ...cat,
          lessons: [...cat.lessons, newLesson],
        };
      })
    );

    setIsLessonModalOpen(false);
  };

  const handleConfirmDeleteLesson = () => {
    if (!deletingLesson) return;
    setLessonCategories((prev) =>
      prev.map((cat) =>
        cat.id === deletingLesson.categoryId
          ? {
              ...cat,
              lessons: cat.lessons.filter((l) => l.id !== deletingLesson.lesson.id),
            }
          : cat
      )
    );
    setDeletingLesson(null);
  };

  const areAllClosureCollapsed =
    closureItems.length > 0 && closureItems.every((item) => collapsedClosureIds[item.id]);

  const handleToggleAllClosureCards = () => {
    if (areAllClosureCollapsed) {
      setCollapsedClosureIds({});
    } else {
      const next: Record<string, boolean> = {};
      closureItems.forEach((item) => {
        next[item.id] = true;
      });
      setCollapsedClosureIds(next);
    }
  };

  const areAllCategoriesCollapsed =
    lessonCategories.length > 0 && lessonCategories.every((cat) => collapsedCategoryIds[cat.id]);

  const handleToggleAllCategories = () => {
    if (areAllCategoriesCollapsed) {
      setCollapsedCategoryIds({});
    } else {
      const next: Record<string, boolean> = {};
      lessonCategories.forEach((cat) => {
        next[cat.id] = true;
      });
      setCollapsedCategoryIds(next);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Module Header */}
      <div className="bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
                <Award className="w-5 h-5 text-[#D99A24]" />
                Project Closure & Lessons Learned
              </h2>
              <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
                {closureSummary.total} Closure Items
              </span>
              <span className="text-xs bg-amber-50 text-[#B07A14] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-amber-200">
                {lessonCategories.length} Categories · {totalLessonsCount} Lessons
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-1">
              Official MASAR Project Closure Record, handover verification, and Lessons Learned documentation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsPdfPreviewOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#F3C465]" />
              <span>View Original PDF</span>
            </button>

            <a
              href={OFFICIAL_CLOSURE_PDF_URL}
              download={OFFICIAL_CLOSURE_PDF_FILENAME}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#CBD5E1] text-[#102653] text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4 text-[#64748B]" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>

        {/* Section Switcher for Easy Navigation */}
        <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSectionView('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              sectionView === 'all'
                ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
            }`}
          >
            All Sections
          </button>
          <button
            type="button"
            onClick={() => setSectionView('closure')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              sectionView === 'closure'
                ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Project Closure Record ({closureSummary.total})</span>
          </button>
          <button
            type="button"
            onClick={() => setSectionView('lessons')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              sectionView === 'lessons'
                ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
            }`}
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            <span>Lessons Learned ({lessonCategories.length})</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SECTION 1: PROJECT CLOSURE RECORD                                 */}
      {/* ================================================================= */}
      {(sectionView === 'all' || sectionView === 'closure') && (
        <section className="space-y-4">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[#102653] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#D99A24]" />
                <span>Project Closure Record</span>
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Formal closure checklist, handover evidence, financial reconciliation, and sign-off status.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleAllClosureCards}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#EAF0F7] border border-[#CBD5E1] text-[#102653] text-xs font-semibold transition-colors cursor-pointer"
              >
                {areAllClosureCollapsed ? (
                  <>
                    <ChevronsUpDown className="w-3.5 h-3.5 text-[#64748B]" />
                    <span>Expand All</span>
                  </>
                ) : (
                  <>
                    <ChevronsDownUp className="w-3.5 h-3.5 text-[#64748B]" />
                    <span>Collapse All</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenAddClosureModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Closure Item</span>
              </button>
            </div>
          </div>

          {/* Project Closure Summary Cards + Progress Bar */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {/* Total Closure Items */}
              <button
                type="button"
                onClick={() => setClosureStatusFilter('ALL')}
                className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
                  closureStatusFilter === 'ALL'
                    ? 'border-[#102653] ring-1 ring-[#102653]/30'
                    : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <span>Total Closure Items</span>
                  <Award className="w-4 h-4 text-[#102653]" />
                </div>
                <div className="text-2xl font-extrabold text-[#102653] mt-1.5 font-mono">
                  {closureSummary.total}
                </div>
                <div className="text-[11px] text-[#64748B] mt-0.5">All closure activities</div>
              </button>

              {/* Completed Closure Items */}
              <button
                type="button"
                onClick={() =>
                  setClosureStatusFilter(
                    closureStatusFilter === 'Completed' ? 'ALL' : 'Completed'
                  )
                }
                className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
                  closureStatusFilter === 'Completed'
                    ? 'border-emerald-500 ring-1 ring-emerald-400/40'
                    : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  <span>Completed Closure Items</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-extrabold text-emerald-700 mt-1.5 font-mono">
                  {closureSummary.completed}
                </div>
                <div className="text-[11px] text-[#64748B] mt-0.5">Verified & signed off</div>
              </button>

              {/* Pending Closure Items */}
              <button
                type="button"
                onClick={() =>
                  setClosureStatusFilter(closureStatusFilter === 'Pending' ? 'ALL' : 'Pending')
                }
                className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
                  closureStatusFilter === 'Pending'
                    ? 'border-[#D99A24] ring-1 ring-[#D99A24]/40'
                    : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#B07A14]">
                  <span>Pending Closure Items</span>
                  <Clock className="w-4 h-4 text-[#D99A24]" />
                </div>
                <div className="text-2xl font-extrabold text-[#B07A14] mt-1.5 font-mono">
                  {closureSummary.pending}
                </div>
                <div className="text-[11px] text-[#64748B] mt-0.5">Awaiting completion</div>
              </button>

              {/* Closure Completion Percentage */}
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#102653]">
                  <span>Closure Completion %</span>
                  <Percent className="w-4 h-4 text-[#D99A24]" />
                </div>
                <div className="text-2xl font-extrabold text-[#102653] mt-1.5 font-mono">
                  {closureSummary.completionPercentage}%
                </div>
                <div className="text-[11px] text-[#64748B] mt-0.5">
                  {closureSummary.completed} of {closureSummary.total} completed
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-[#102653]">
                  Project Closure Progress
                </span>
                <span className="font-mono font-extrabold text-[#102653]">
                  {closureSummary.completionPercentage}% ({closureSummary.completed}/
                  {closureSummary.total})
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#EAF0F7] rounded-full overflow-hidden border border-[#E2E8F0]">
                <div
                  className="h-full bg-gradient-to-r from-[#102653] via-[#1B3A75] to-[#D99A24] rounded-full transition-all duration-300"
                  style={{ width: `${closureSummary.completionPercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Closure Items List */}
          {visibleClosureItems.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center space-y-2.5 shadow-sm">
              <Award className="w-7 h-7 text-[#94A3B8] mx-auto" />
              <div className="text-sm font-bold text-[#102653]">
                {closureItems.length === 0
                  ? 'No Closure Items Yet'
                  : `No ${closureStatusFilter} Closure Items`}
              </div>
              <p className="text-xs text-[#64748B]">
                {closureItems.length === 0
                  ? 'Add a closure item to begin documenting project closure.'
                  : 'Switch the status filter back to Total Closure Items to view all records.'}
              </p>
              {closureStatusFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setClosureStatusFilter('ALL')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold cursor-pointer"
                >
                  Show All Closure Items
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {visibleClosureItems.map((item, idx) => {
                const isCollapsed = Boolean(collapsedClosureIds[item.id]);
                const ownerMember = getMemberByName(item.owner);
                const isCompleted = item.status === 'Completed';

                return (
                  <div
                    key={item.id}
                    className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden transition-shadow hover:shadow-md"
                  >
                    {/* Card Header */}
                    <div className="px-4 sm:px-5 py-3.5 bg-[#EAF0F7]/70 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="flex items-start sm:items-center gap-3 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-[#102653] text-[#F3C465] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-[#102653] leading-snug">
                            {item.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-[11px] text-[#64748B]">
                            <span className="inline-flex items-center gap-1.5">
                              {ownerMember && (
                                <span
                                  className={`w-4 h-4 rounded-full ${ownerMember.avatarColor} text-white text-[9px] font-bold flex items-center justify-center shrink-0`}
                                >
                                  {ownerMember.initials}
                                </span>
                              )}
                              <strong className="text-[#243247]">{item.owner}</strong>
                              {(item.ownerRole || ownerMember?.role) && (
                                <span>· {item.ownerRole || ownerMember?.role}</span>
                              )}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#102653]">
                              <Calendar className="w-3 h-3 text-[#D99A24]" />
                              {formatClosureDate(item.date)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {/* Manual Status Toggle */}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isCompleted}
                          onClick={() => handleToggleClosureStatus(item.id)}
                          title="Click to manually toggle Completed / Pending"
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            isCompleted
                              ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Square className="w-3.5 h-3.5 text-[#D99A24]" />
                          )}
                          <span>{item.status}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditClosureModal(item)}
                          title="Edit Closure Item"
                          className="p-1.5 rounded-lg bg-white hover:bg-amber-50 text-[#B07A14] border border-[#CBD5E1] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingClosureItem(item)}
                          title="Delete Closure Item"
                          className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-[#CBD5E1] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setCollapsedClosureIds((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                          title={isCollapsed ? 'Expand Evidence / Details' : 'Collapse Evidence / Details'}
                          className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#102653] border border-[#CBD5E1] cursor-pointer"
                        >
                          {isCollapsed ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronUp className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Expandable Evidence / Details Body */}
                    {!isCollapsed && (
                      <div className="px-4 sm:px-5 py-4 text-xs text-[#243247] leading-relaxed">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                          Evidence / Details
                        </div>
                        <p className="whitespace-pre-line">{item.evidence}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* SECTION 2: LESSONS LEARNED                                        */}
      {/* ================================================================= */}
      {(sectionView === 'all' || sectionView === 'lessons') && (
        <section
          className={`space-y-4 ${
            sectionView === 'all' ? 'pt-6 border-t border-[#E2E8F0]' : ''
          }`}
        >
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[#102653] flex items-center gap-2">
                <BookOpenCheck className="w-5 h-5 text-[#D99A24]" />
                <span>Lessons Learned</span>
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Key insights, validation outcomes, delay drivers, effective practices, and recommendations for future phases.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleAllCategories}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#EAF0F7] border border-[#CBD5E1] text-[#102653] text-xs font-semibold transition-colors cursor-pointer"
              >
                {areAllCategoriesCollapsed ? (
                  <>
                    <ChevronsUpDown className="w-3.5 h-3.5 text-[#64748B]" />
                    <span>Expand All</span>
                  </>
                ) : (
                  <>
                    <ChevronsDownUp className="w-3.5 h-3.5 text-[#64748B]" />
                    <span>Collapse All</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenAddCategoryModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <FolderPlus className="w-4 h-4 text-[#F3C465]" />
                <span>Add Category</span>
              </button>
            </div>
          </div>

          {lessonCategories.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center space-y-3 shadow-sm">
              <BookOpenCheck className="w-8 h-8 text-[#94A3B8] mx-auto" />
              <div className="text-sm font-bold text-[#102653]">No Lesson Categories</div>
              <p className="text-xs text-[#64748B]">
                Add a lesson category to record lessons learned for future projects.
              </p>
              <button
                type="button"
                onClick={handleOpenAddCategoryModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white text-xs font-bold cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5 text-[#F3C465]" />
                <span>Add Category</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {lessonCategories.map((category, catIndex) => {
                const isCollapsed = Boolean(collapsedCategoryIds[category.id]);

                return (
                  <div
                    key={category.id}
                    className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden"
                  >
                    {/* Category Header */}
                    <div className="px-4 sm:px-5 py-3.5 bg-[#102653] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="px-2 py-0.5 rounded-md bg-[#D99A24] text-[#102653] font-mono font-extrabold text-xs shrink-0">
                          {catIndex + 1}
                        </span>
                        <h4 className="text-sm font-bold tracking-tight truncate">
                          {category.title}
                        </h4>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/15 text-[#F3C465] font-mono font-semibold shrink-0">
                          {category.lessons.length} lesson{category.lessons.length === 1 ? '' : 's'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenAddLessonModal(category.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-[#102653] text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Lesson</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenRenameCategoryModal(category)}
                          title="Rename Category"
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingCategory(category)}
                          title="Delete Category"
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-rose-500/80 text-white border border-white/15 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setCollapsedCategoryIds((prev) => ({
                              ...prev,
                              [category.id]: !prev[category.id],
                            }))
                          }
                          title={isCollapsed ? 'Expand Category' : 'Collapse Category'}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors cursor-pointer"
                        >
                          {isCollapsed ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronUp className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Category Lessons */}
                    {!isCollapsed && (
                      <div className="divide-y divide-[#E2E8F0]">
                        {category.lessons.length === 0 ? (
                          <div className="p-5 text-center text-xs text-[#64748B] flex flex-col items-center gap-2">
                            <span>No lessons in this category yet.</span>
                            <button
                              type="button"
                              onClick={() => handleOpenAddLessonModal(category.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EAF0F7] hover:bg-[#DCE6F2] text-[#102653] font-semibold border border-[#CBD5E1] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5 text-[#D99A24]" />
                              <span>Add First Lesson</span>
                            </button>
                          </div>
                        ) : (
                          category.lessons.map((lesson) => (
                            <div
                              key={lesson.id}
                              className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
                            >
                              <div className="text-xs text-[#243247] leading-relaxed space-y-1.5 sm:space-y-0">
                                {lesson.label && (
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-md font-bold text-[11px] mr-2 ${getLessonLabelStyle(
                                      lesson.label
                                    )}`}
                                  >
                                    {lesson.label}
                                  </span>
                                )}
                                <span className="align-middle">{lesson.description}</span>
                              </div>

                              <div className="inline-flex items-center gap-1 shrink-0 self-end sm:self-start">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditLessonModal(category.id, lesson)}
                                  title="Edit Lesson"
                                  className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-amber-50 text-[#B07A14] border border-[#E2E8F0] cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDeletingLesson({ categoryId: category.id, lesson })
                                  }
                                  title="Delete Lesson"
                                  className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-rose-50 text-rose-600 border border-[#E2E8F0] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* ADD / EDIT CLOSURE ITEM MODAL                                     */}
      {/* ================================================================= */}
      {isClosureModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsClosureModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#102653] text-[#F3C465] flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#102653]">
                    {editingClosureId ? 'Edit Closure Item' : 'Add New Closure Item'}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Changes are saved automatically to Project Closure Record.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsClosureModalOpen(false)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveClosureForm} className="p-5 space-y-4 text-xs">
              {closureFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{closureFormError}</span>
                </div>
              )}

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Closure Item <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={closureForm.title}
                  onChange={(e) => setClosureForm((s) => ({ ...s, title: e.target.value }))}
                  placeholder="e.g. Final Acceptance Sign-Off"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Owner <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={closureForm.owner}
                    onChange={(e) => {
                      const nextOwner = e.target.value;
                      const matched = getMemberByName(nextOwner);
                      setClosureForm((s) => ({
                        ...s,
                        owner: nextOwner,
                        ownerRole: matched?.role || s.ownerRole,
                      }));
                    }}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  >
                    {closureOwnerOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">Owner Role</label>
                  <input
                    type="text"
                    value={closureForm.ownerRole}
                    onChange={(e) => setClosureForm((s) => ({ ...s, ownerRole: e.target.value }))}
                    placeholder="e.g. Project Manager"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Date <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="date"
                    value={closureForm.date}
                    onChange={(e) => setClosureForm((s) => ({ ...s, date: e.target.value }))}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-mono focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Status <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={closureForm.status}
                    onChange={(e) =>
                      setClosureForm((s) => ({
                        ...s,
                        status: e.target.value as ClosureItemStatus,
                      }))
                    }
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Evidence / Details <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={5}
                  value={closureForm.evidence}
                  onChange={(e) => setClosureForm((s) => ({ ...s, evidence: e.target.value }))}
                  placeholder="Describe closure evidence, handover details, and verification notes..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsClosureModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold shadow-sm cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingClosureId ? 'Save Changes' : 'Add Closure Item'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* DELETE CLOSURE ITEM CONFIRMATION MODAL                            */}
      {/* ================================================================= */}
      {deletingClosureItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeletingClosureItem(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <h3 className="text-sm font-bold text-rose-800">Delete Closure Item</h3>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-[#243247] leading-relaxed">
                Are you sure you want to delete closure item{' '}
                <strong className="text-[#102653]">{deletingClosureItem.title}</strong>? This action
                cannot be undone.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setDeletingClosureItem(null)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteClosureItem}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-sm cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ADD / RENAME CATEGORY MODAL                                       */}
      {/* ================================================================= */}
      {isCategoryModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsCategoryModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-4 h-4 text-[#102653]" />
                <h3 className="text-sm font-bold text-[#102653]">
                  {editingCategoryId ? 'Rename Lesson Category' : 'Add Lesson Category'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCategoryForm} className="p-5 space-y-4 text-xs">
              {categoryFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{categoryFormError}</span>
                </div>
              )}

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Category Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={categoryTitleInput}
                  onChange={(e) => setCategoryTitleInput(e.target.value)}
                  placeholder="e.g. Key Stakeholder Recommendations"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold shadow-sm cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingCategoryId ? 'Save Name' : 'Add Category'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* DELETE CATEGORY CONFIRMATION MODAL                                */}
      {/* ================================================================= */}
      {deletingCategory && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeletingCategory(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <h3 className="text-sm font-bold text-rose-800">Delete Lesson Category</h3>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-[#243247] leading-relaxed">
                Are you sure you want to delete category{' '}
                <strong className="text-[#102653]">{deletingCategory.title}</strong> and its{' '}
                <strong>{deletingCategory.lessons.length}</strong> lesson(s)? This action cannot be
                undone.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setDeletingCategory(null)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteCategory}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-sm cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ADD / EDIT LESSON MODAL                                           */}
      {/* ================================================================= */}
      {isLessonModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsLessonModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpenCheck className="w-4 h-4 text-[#102653]" />
                <h3 className="text-sm font-bold text-[#102653]">
                  {editingLessonId ? 'Edit Lesson' : 'Add New Lesson'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsLessonModalOpen(false)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLessonForm} className="p-5 space-y-4 text-xs">
              {lessonFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{lessonFormError}</span>
                </div>
              )}

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Topic / Tag <span className="text-[#64748B] font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={lessonForm.label}
                  onChange={(e) => setLessonForm((s) => ({ ...s, label: e.target.value }))}
                  placeholder="e.g. START, STOP, CONTINUE, or topic heading"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Lesson Statement <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={4}
                  value={lessonForm.description}
                  onChange={(e) => setLessonForm((s) => ({ ...s, description: e.target.value }))}
                  placeholder="Enter the lesson learned or recommendation..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsLessonModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold shadow-sm cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingLessonId ? 'Save Changes' : 'Add Lesson'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* DELETE LESSON CONFIRMATION MODAL                                  */}
      {/* ================================================================= */}
      {deletingLesson && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeletingLesson(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <h3 className="text-sm font-bold text-rose-800">Delete Lesson</h3>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-[#243247] leading-relaxed">
                Are you sure you want to delete this lesson
                {deletingLesson.lesson.label ? (
                  <>
                    {' '}
                    (<strong className="text-[#102653]">{deletingLesson.lesson.label}</strong>)
                  </>
                ) : null}
                ? This action cannot be undone.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setDeletingLesson(null)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteLesson}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-sm cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ORIGINAL PDF PREVIEW MODAL                                        */}
      {/* ================================================================= */}
      {isPdfPreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setIsPdfPreviewOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-5 py-3.5 bg-[#EAF0F7] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#102653] text-[#F3C465] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#102653] truncate">
                    {OFFICIAL_CLOSURE_PDF_FILENAME}
                  </h3>
                  <p className="text-[11px] text-[#64748B] truncate">
                    Official MASAR Project Closure Record & Lessons Learned (Pages 1–2)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={OFFICIAL_CLOSURE_PDF_URL}
                  download={OFFICIAL_CLOSURE_PDF_FILENAME}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setIsPdfPreviewOpen(false)}
                  className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] transition-colors cursor-pointer"
                  aria-label="Close PDF preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-[#F4F6F9]">
              <iframe
                src={`${OFFICIAL_CLOSURE_PDF_URL}#view=FitH`}
                title="MASAR Project Closure and Lessons Learned PDF Preview"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
