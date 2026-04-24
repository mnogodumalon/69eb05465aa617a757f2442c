import { useDashboardData } from '@/hooks/useDashboardData';
import type { DateiUpload } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { formatDate } from '@/lib/formatters';
import { useState, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DateiUploadDialog } from '@/components/dialogs/DateiUploadDialog';
import {
  IconAlertCircle, IconTool, IconRefresh, IconCheck,
  IconPlus, IconSearch, IconDownload, IconPencil, IconTrash,
  IconFile, IconFileZip, IconDatabase, IconCpu, IconBinaryTree, IconFiles,
  IconLock, IconLockOpen, IconCalendar, IconBuilding, IconUser,
} from '@tabler/icons-react';

const APPGROUP_ID = '69eb05465aa617a757f2442c';
const REPAIR_ENDPOINT = '/claude/build/repair';

const TYPE_ICONS: Record<string, React.ReactNode> = {
  binaer_allgemein: <IconBinaryTree size={20} className="shrink-0" />,
  ausfuehrbar: <IconCpu size={20} className="shrink-0" />,
  archiv: <IconFileZip size={20} className="shrink-0" />,
  datenbank: <IconDatabase size={20} className="shrink-0" />,
  firmware: <IconFile size={20} className="shrink-0" />,
  sonstiges: <IconFiles size={20} className="shrink-0" />,
};

const TYPE_COLORS: Record<string, string> = {
  binaer_allgemein: 'bg-blue-50 text-blue-700 border-blue-200',
  ausfuehrbar: 'bg-red-50 text-red-700 border-red-200',
  archiv: 'bg-amber-50 text-amber-700 border-amber-200',
  datenbank: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  firmware: 'bg-violet-50 text-violet-700 border-violet-200',
  sonstiges: 'bg-gray-50 text-gray-600 border-gray-200',
};

const TYPE_FILTER_LABELS: { key: string; label: string }[] = [
  { key: 'alle', label: 'Alle' },
  { key: 'binaer_allgemein', label: 'Binärdatei' },
  { key: 'ausfuehrbar', label: 'Ausführbar' },
  { key: 'archiv', label: 'Archiv' },
  { key: 'datenbank', label: 'Datenbank' },
  { key: 'firmware', label: 'Firmware' },
  { key: 'sonstiges', label: 'Sonstiges' },
];

export default function DashboardOverview() {
  const { dateiUpload, loading, error, fetchAll } = useDashboardData();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('alle');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<DateiUpload | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DateiUpload | null>(null);

  // ALL hooks before early returns
  const filtered = useMemo(() => {
    let result = dateiUpload;
    if (typeFilter !== 'alle') {
      result = result.filter(r => r.fields.datei_typ?.key === typeFilter);
    }
    if (search.trim()) {
      const s = search.toLowerCase();
      result = result.filter(r =>
        (r.fields.datei_titel ?? '').toLowerCase().includes(s) ||
        (r.fields.vorname ?? '').toLowerCase().includes(s) ||
        (r.fields.nachname ?? '').toLowerCase().includes(s) ||
        (r.fields.organisation ?? '').toLowerCase().includes(s) ||
        (r.fields.datei_beschreibung ?? '').toLowerCase().includes(s)
      );
    }
    return result;
  }, [dateiUpload, typeFilter, search]);

  const stats = useMemo(() => {
    const total = dateiUpload.length;
    const vertraulich = dateiUpload.filter(r => r.fields.vertraulich).length;
    const mitDatei = dateiUpload.filter(r => r.fields.binaerdatei).length;
    const typen = new Set(dateiUpload.map(r => r.fields.datei_typ?.key).filter(Boolean)).size;
    return { total, vertraulich, mitDatei, typen };
  }, [dateiUpload]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const handleCreate = async (fields: DateiUpload['fields']) => {
    await LivingAppsService.createDateiUploadEntry(fields);
    fetchAll();
  };

  const handleEdit = async (fields: DateiUpload['fields']) => {
    if (!editRecord) return;
    await LivingAppsService.updateDateiUploadEntry(editRecord.record_id, fields);
    setEditRecord(null);
    fetchAll();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteDateiUploadEntry(deleteTarget.record_id);
    setDeleteTarget(null);
    fetchAll();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Datei-Austausch</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Dateien hochladen, teilen und verwalten</p>
        </div>
        <Button onClick={() => { setEditRecord(null); setDialogOpen(true); }} className="shrink-0 gap-2">
          <IconPlus size={16} className="shrink-0" />
          <span>Neue Datei</span>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Dateien gesamt"
          value={String(stats.total)}
          description="Alle hochgeladenen Dateien"
          icon={<IconFiles size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Mit Dateianhang"
          value={String(stats.mitDatei)}
          description="Einträge mit Binärdatei"
          icon={<IconFile size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Vertraulich"
          value={String(stats.vertraulich)}
          description="Als vertraulich markiert"
          icon={<IconLock size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Dateitypen"
          value={String(stats.typen)}
          description="Verschiedene Kategorien"
          icon={<IconDatabase size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Filter & Search bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground shrink-0" />
          <Input
            placeholder="Suchen nach Titel, Name, Organisation..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {TYPE_FILTER_LABELS.map(t => (
            <button
              key={t.key}
              onClick={() => setTypeFilter(t.key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                typeFilter === t.key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {t.label}
              {t.key !== 'alle' && (
                <span className="ml-1.5 text-xs opacity-70">
                  {dateiUpload.filter(r => r.fields.datei_typ?.key === t.key).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* File cards */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 rounded-2xl border-2 border-dashed border-border">
          <IconFiles size={48} className="text-muted-foreground" stroke={1.5} />
          <div className="text-center">
            <p className="font-medium text-foreground">Keine Dateien gefunden</p>
            <p className="text-sm text-muted-foreground mt-1">
              {search || typeFilter !== 'alle' ? 'Passe deine Filter an oder' : 'Lade deine erste Datei hoch oder'}{' '}
              <button
                className="text-primary underline underline-offset-2"
                onClick={() => { setEditRecord(null); setDialogOpen(true); }}
              >
                erstelle einen neuen Eintrag
              </button>
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(record => {
            const typ = record.fields.datei_typ;
            const typKey = typ?.key ?? 'sonstiges';
            const colorClass = TYPE_COLORS[typKey] ?? TYPE_COLORS.sonstiges;
            const icon = TYPE_ICONS[typKey] ?? TYPE_ICONS.sonstiges;

            return (
              <div
                key={record.record_id}
                className="group rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
              >
                {/* Card header with type color */}
                <div className={`flex items-center gap-3 px-4 py-3 border-b border-border ${colorClass} bg-opacity-50`}>
                  <span className={`p-1.5 rounded-lg border ${colorClass}`}>
                    {icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">
                      {record.fields.datei_titel || 'Ohne Titel'}
                    </p>
                    {typ && (
                      <span className="text-xs opacity-75">{typ.label}</span>
                    )}
                  </div>
                  {record.fields.vertraulich && (
                    <span title="Vertraulich">
                      <IconLock size={14} className="shrink-0 text-amber-600" />
                    </span>
                  )}
                  {!record.fields.vertraulich && (
                    <span title="Öffentlich">
                      <IconLockOpen size={14} className="shrink-0 text-muted-foreground" />
                    </span>
                  )}
                </div>

                {/* Card body */}
                <div className="flex-1 px-4 py-3 space-y-2">
                  {record.fields.datei_beschreibung && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {record.fields.datei_beschreibung}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {(record.fields.vorname || record.fields.nachname) && (
                      <span className="flex items-center gap-1 min-w-0">
                        <IconUser size={12} className="shrink-0" />
                        <span className="truncate">
                          {[record.fields.vorname, record.fields.nachname].filter(Boolean).join(' ')}
                        </span>
                      </span>
                    )}
                    {record.fields.organisation && (
                      <span className="flex items-center gap-1 min-w-0">
                        <IconBuilding size={12} className="shrink-0" />
                        <span className="truncate">{record.fields.organisation}</span>
                      </span>
                    )}
                    {record.fields.upload_datum && (
                      <span className="flex items-center gap-1 min-w-0">
                        <IconCalendar size={12} className="shrink-0" />
                        <span>{formatDate(record.fields.upload_datum)}</span>
                      </span>
                    )}
                  </div>

                  {record.fields.datei_version && (
                    <Badge variant="secondary" className="text-xs">
                      v{record.fields.datei_version}
                    </Badge>
                  )}
                </div>

                {/* Card footer actions */}
                <div className="px-4 py-3 border-t border-border bg-muted/30 flex items-center gap-2 flex-wrap">
                  {record.fields.binaerdatei ? (
                    <a
                      href={record.fields.binaerdatei}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                    >
                      <IconDownload size={13} className="shrink-0" />
                      Herunterladen
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground italic">Keine Datei angehängt</span>
                  )}
                  <div className="ml-auto flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => { setEditRecord(record); setDialogOpen(true); }}
                      title="Bearbeiten"
                    >
                      <IconPencil size={14} className="shrink-0" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(record)}
                      title="Löschen"
                    >
                      <IconTrash size={14} className="shrink-0" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Results count */}
      {filtered.length > 0 && (
        <p className="text-xs text-muted-foreground text-center pb-2">
          {filtered.length} von {dateiUpload.length} Einträgen angezeigt
        </p>
      )}

      {/* Dialogs */}
      <DateiUploadDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditRecord(null); }}
        onSubmit={editRecord ? handleEdit : handleCreate}
        defaultValues={editRecord?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['DateiUpload']}
        enablePhotoLocation={AI_PHOTO_LOCATION['DateiUpload']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eintrag löschen"
        description={`Soll der Eintrag "${deleteTarget?.fields.datei_titel || 'dieser Eintrag'}" wirklich gelöscht werden? Diese Aktion kann nicht rückgängig gemacht werden.`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-10 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-52 rounded-2xl" />)}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const [repairing, setRepairing] = useState(false);
  const [repairStatus, setRepairStatus] = useState('');
  const [repairDone, setRepairDone] = useState(false);
  const [repairFailed, setRepairFailed] = useState(false);

  const handleRepair = async () => {
    setRepairing(true);
    setRepairStatus('Reparatur wird gestartet...');
    setRepairFailed(false);

    const errorContext = JSON.stringify({
      type: 'data_loading',
      message: error.message,
      stack: (error.stack ?? '').split('\n').slice(0, 10).join('\n'),
      url: window.location.href,
    });

    try {
      const resp = await fetch(REPAIR_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ appgroup_id: APPGROUP_ID, error_context: errorContext }),
      });

      if (!resp.ok || !resp.body) {
        setRepairing(false);
        setRepairFailed(true);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data: ')) continue;
          const content = line.slice(6);
          if (content.startsWith('[STATUS]')) {
            setRepairStatus(content.replace(/^\[STATUS]\s*/, ''));
          }
          if (content.startsWith('[DONE]')) {
            setRepairDone(true);
            setRepairing(false);
          }
          if (content.startsWith('[ERROR]') && !content.includes('Dashboard-Links')) {
            setRepairFailed(true);
          }
        }
      }
    } catch {
      setRepairing(false);
      setRepairFailed(true);
    }
  };

  if (repairDone) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center">
          <IconCheck size={22} className="text-green-500" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold text-foreground mb-1">Dashboard repariert</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Das Problem wurde behoben. Bitte laden Sie die Seite neu.</p>
        </div>
        <Button size="sm" onClick={() => window.location.reload()}>
          <IconRefresh size={14} className="mr-1" />Neu laden
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          {repairing ? repairStatus : error.message}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onRetry} disabled={repairing}>Erneut versuchen</Button>
        <Button size="sm" onClick={handleRepair} disabled={repairing}>
          {repairing
            ? <span className="inline-block w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-1" />
            : <IconTool size={14} className="mr-1" />}
          {repairing ? 'Reparatur läuft...' : 'Dashboard reparieren'}
        </Button>
      </div>
      {repairFailed && <p className="text-sm text-destructive">Automatische Reparatur fehlgeschlagen. Bitte kontaktieren Sie den Support.</p>}
    </div>
  );
}
