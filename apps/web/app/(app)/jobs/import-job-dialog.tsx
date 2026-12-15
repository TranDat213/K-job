'use client';

import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, Download } from 'lucide-react';
import { jobsApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Alert, Button, Dialog } from '@/components/ui';

interface RowError {
  row: number;
  column?: string;
  message: string;
}

const isExcel = (f: File) => f.name.endsWith('.xlsx') || f.name.endsWith('.xls');

export function ImportJobDialog({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [rowErrors, setRowErrors] = useState<RowError[]>([]);
  const [successMessage, setSuccessMessage] = useState('');

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      await jobsApi.downloadTemplate();
    } catch (err: any) {
      alert(err.message || 'Không thể tải file mẫu');
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const pickFile = (selected?: File) => {
    setGeneralError('');
    setRowErrors([]);
    setSuccessMessage('');
    if (!selected) return;
    if (!isExcel(selected)) {
      setGeneralError('Vui lòng chọn file định dạng Excel (.xlsx hoặc .xls)');
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async () => {
    if (!file) {
      setGeneralError('Vui lòng chọn file Excel để nhập');
      return;
    }

    setLoading(true);
    setGeneralError('');
    setRowErrors([]);
    setSuccessMessage('');

    try {
      const res = await jobsApi.importExcel(file);
      setSuccessMessage(res.message || 'Đã nhập dữ liệu thành công!');
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1200);
    } catch (err: any) {
      if (err.errors && Array.isArray(err.errors) && err.errors.length > 0) {
        setRowErrors(err.errors);
        setGeneralError(`Phát hiện ${err.errors.length} lỗi trong file Excel. Vui lòng kiểm tra lại.`);
      } else {
        setGeneralError(err.message || 'Đã có lỗi xảy ra khi nhập dữ liệu');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) onClose();
  };

  return (
    <Dialog
      width="2xl"
      icon={<FileSpreadsheet className="w-5 h-5" />}
      title="Nhập công việc từ Excel"
      description="Thêm hàng loạt công việc bằng file bảng tính (.xlsx)"
      onClose={handleClose}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>
            Hủy
          </Button>
          <Button onClick={handleSubmit} disabled={!file || loading}>
            {loading && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {loading ? 'Đang xử lý...' : 'Tiến hành nhập'}
          </Button>
        </>
      }
    >
      {/* Template download */}
      <Alert
        variant="info"
        action={
          <Button variant="outline" size="sm" onClick={handleDownloadTemplate} disabled={downloadingTemplate}>
            <Download className="w-3.5 h-3.5 text-primary" />
            {downloadingTemplate ? 'Đang tải...' : 'Tải file mẫu (.xlsx)'}
          </Button>
        }
      >
        <p className="font-semibold">Bạn chưa có file mẫu?</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Tải file mẫu để điền thông tin đúng cấu trúc và các cột quy định
        </p>
      </Alert>

      {/* Upload area */}
      <div
        onDrop={(e) => {
          e.preventDefault();
          pickFile(e.dataTransfer.files?.[0]);
        }}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3',
          file ? 'border-primary bg-primary/5' : 'border-card-border hover:border-primary/50 hover:bg-muted/50',
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={(e) => pickFile(e.target.files?.[0])}
          className="hidden"
        />
        <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center text-primary">
          <Upload className="w-6 h-6" />
        </div>
        {file ? (
          <div>
            <p className="text-sm font-semibold text-foreground">{file.name}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {(file.size / 1024).toFixed(1)} KB — Nhấp để đổi file khác
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-semibold text-foreground">
              Kéo thả file Excel vào đây hoặc <span className="text-primary underline">chọn từ máy tính</span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">Hỗ trợ định dạng .xlsx hoặc .xls (Tối đa 10MB)</p>
          </div>
        )}
      </div>

      {successMessage && <Alert variant="success">{successMessage}</Alert>}
      {generalError && !successMessage && <Alert>{generalError}</Alert>}

      {rowErrors.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-destructive-foreground uppercase tracking-wider">
            Chi tiết lỗi theo từng dòng ({rowErrors.length})
          </p>
          <div className="border border-destructive/30 bg-destructive/10 rounded-xl max-h-48 overflow-y-auto divide-y divide-destructive/20 text-xs">
            {rowErrors.map((err, i) => (
              <div key={i} className="px-4 py-2.5 flex items-start gap-3">
                <span className="font-bold text-destructive-foreground shrink-0">Dòng {err.row}:</span>
                <span className="text-foreground">
                  {err.column && <strong className="font-semibold">[{err.column}] </strong>}
                  {err.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Dialog>
  );
}
