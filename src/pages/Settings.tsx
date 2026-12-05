import { useRef, useState } from 'react';
import { Download, Upload, Trash2, AlertTriangle, Sun, Moon } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useToast } from '../contexts/ToastContext';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import type { BackupData } from '../types';

export function Settings() {
  const { settings, saveSettings, exportBackup, importBackup, wipeAllData } = useAppData();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<BackupData | null>(null);
  const [confirmWipeOpen, setConfirmWipeOpen] = useState(false);

  const handleExport = async () => {
    const data = await exportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studyos-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exportado com sucesso.', 'success');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string) as BackupData;
        setPendingImport(data);
      } catch {
        showToast('Arquivo inválido. Verifique o backup selecionado.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const confirmImport = async () => {
    if (!pendingImport) return;
    await importBackup(pendingImport);
    setPendingImport(null);
  };

  const confirmWipe = async () => {
    await wipeAllData();
    setConfirmWipeOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-200">Aparência</h2>
          <p className="mt-1 text-xs text-slate-500">Escolha o tema mais confortável para estudar.</p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Tema da interface">
          <Button variant={settings.theme === 'light' ? 'primary' : 'secondary'} size="sm" aria-pressed={settings.theme === 'light'} onClick={() => saveSettings({ theme: 'light' })}>
            <Sun size={16} /> Claro
          </Button>
          <Button variant={settings.theme === 'dark' ? 'primary' : 'secondary'} size="sm" aria-pressed={settings.theme === 'dark'} onClick={() => saveSettings({ theme: 'dark' })}>
            <Moon size={16} /> Escuro
          </Button>
        </div>
      </Card>
      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-slate-200">Perfil</h2>
        <Input
          id="userName"
          label="Nome de exibição"
          value={settings.userName}
          onChange={(e) => saveSettings({ userName: e.target.value })}
        />
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-slate-200">Pomodoro</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Input
            id="pomodoroFocus"
            type="number"
            min={1}
            label="Foco (min)"
            value={settings.pomodoroFocus}
            onChange={(e) => saveSettings({ pomodoroFocus: Number(e.target.value) })}
          />
          <Input
            id="pomodoroShortBreak"
            type="number"
            min={1}
            label="Pausa curta (min)"
            value={settings.pomodoroShortBreak}
            onChange={(e) => saveSettings({ pomodoroShortBreak: Number(e.target.value) })}
          />
          <Input
            id="pomodoroLongBreak"
            type="number"
            min={1}
            label="Pausa longa (min)"
            value={settings.pomodoroLongBreak}
            onChange={(e) => saveSettings({ pomodoroLongBreak: Number(e.target.value) })}
          />
          <Input
            id="pomodoroLongBreakInterval"
            type="number"
            min={1}
            label="Sessões p/ pausa longa"
            value={settings.pomodoroLongBreakInterval}
            onChange={(e) => saveSettings({ pomodoroLongBreakInterval: Number(e.target.value) })}
          />
        </div>
        <label className="flex items-center gap-2.5 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => saveSettings({ soundEnabled: e.target.checked })}
            className="h-4 w-4 accent-indigo-500"
          />
          Ativar som de notificação
        </label>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-slate-200">Backup de dados</h2>
        <p className="text-xs text-slate-500">
          Seus dados ficam salvos apenas neste dispositivo. Exporte um backup regularmente para não
          perder seu progresso.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" size="sm" onClick={handleExport}>
            <Download size={15} />
            Exportar dados
          </Button>
          <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload size={15} />
            Importar dados
          </Button>
          <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleFileSelect} />
        </div>
      </Card>

      <Card className="flex flex-col gap-4 border-rose-500/20">
        <h2 className="text-sm font-semibold text-rose-400">Zona de perigo</h2>
        <p className="text-xs text-slate-500">
          Apagar todos os dados é uma ação irreversível. Suas tarefas, matérias, sessões e metas
          serão perdidas permanentemente.
        </p>
        <Button variant="danger" size="sm" className="w-fit" onClick={() => setConfirmWipeOpen(true)}>
          <Trash2 size={15} />
          Apagar todos os dados
        </Button>
      </Card>

      <Modal
        open={!!pendingImport}
        onClose={() => setPendingImport(null)}
        title="Confirmar importação"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPendingImport(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmImport}>
              Importar e substituir
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-400" />
          <p className="text-sm text-slate-300">
            Os dados atuais deste dispositivo serão substituídos pelos dados do arquivo importado.
            Essa ação não pode ser desfeita.
          </p>
        </div>
      </Modal>

      <Modal
        open={confirmWipeOpen}
        onClose={() => setConfirmWipeOpen(false)}
        title="Apagar todos os dados"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmWipeOpen(false)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmWipe}>
              Apagar tudo
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3.5">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-rose-400" />
          <p className="text-sm text-slate-300">
            Tem certeza que deseja apagar todas as tarefas, matérias, sessões de estudo e metas?
            Essa ação é permanente.
          </p>
        </div>
      </Modal>
    </div>
  );
}
