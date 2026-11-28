import { TaskApiDto } from '@/features/tasks/types/task.types';

/**
 * Local development fixture tasks used only when ENV.useMockApi is enabled.
 * Mirrors the exact backend API DTO contract in PRD Section 10 & 11.
 */
export const MOCK_TASK_DTOS: TaskApiDto[] = [
  {
    id: 'tugas-studi-kasus-01',
    title: 'Laporan Analisis Studi Kasus Produk Digital',
    program_name: 'Kopilab Batch 2026',
    description:
      'Susun laporan analisis kebutuhan pengguna, alur utama produk, dan rekomendasi perbaikan berdasarkan studi kasus yang telah dibagikan pada sesi pekan ini.',
    instructions: [
      'Gunakan format penamaan berkas: NamaLengkap_NomorPeserta_StudiKasus01.',
      'Sertakan ringkasan eksekutif maksimal 1 halaman pada bagian awal laporan.',
      'Lampirkan diagram alur atau tangkapan layar pendukung bila diperlukan.',
      'Pastikan seluruh berkas dapat dibuka dengan baik sebelum menekan tombol kirim.',
    ],
    deadline_at: '2026-12-20T16:59:00.000Z',
    allowed_mime_types: [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png',
    ],
    max_file_size_bytes: 10 * 1024 * 1024,
    max_files: 3,
    status: 'active',
    field_config: {
      require_email: true,
      show_email: true,
      require_class_or_group: true,
      show_class_or_group: true,
      participant_identifier_label: 'Nomor Peserta / NIM',
      participant_identifier_placeholder: 'Contoh: KPL-2026-042',
      class_or_group_label: 'Kelas / Kelompok',
      class_or_group_placeholder: 'Contoh: Kelas A - Kelompok 2',
    },
  },
  {
    id: 'tugas-ringkasan-riset-02',
    title: 'Ringkasan Wawancara Pengguna & Sintesis Temuan',
    program_name: 'Kopilab Batch 2026',
    description:
      'Kumpulkan dokumen ringkasan hasil wawancara minimal 3 responden beserta poin temuan utama dalam satu berkas PDF.',
    instructions: [
      'Gabungkan seluruh catatan wawancara dan matriks temuan dalam satu berkas PDF.',
      'Cantumkan tanggal pelaksanaan dan profil ringkas responden tanpa data pribadi sensitif.',
      'Ukuran berkas tidak melebihi 5 MB.',
    ],
    deadline_at: '2026-12-27T16:59:00.000Z',
    allowed_mime_types: ['application/pdf'],
    max_file_size_bytes: 5 * 1024 * 1024,
    max_files: 1,
    status: 'active',
    field_config: {
      require_email: false,
      show_email: true,
      require_class_or_group: false,
      show_class_or_group: true,
      participant_identifier_label: 'Nomor Peserta',
      participant_identifier_placeholder: 'Contoh: KPL-2026-042',
      class_or_group_label: 'Kelompok',
      class_or_group_placeholder: 'Contoh: Kelompok 2',
    },
  },
];

