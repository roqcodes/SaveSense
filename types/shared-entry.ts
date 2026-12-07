import { AnalysisResult } from '@/types/analysis';

export interface SharedEntryRow {
  id: string;
  user_id: string;
  created_at: string;
  content_type: string;
  value: string;
  platform: string | null;
  metadata: Record<string, unknown> | null;
  is_processed: boolean | null;
  analysis?: AnalysisResult | null;
  watched?: boolean | null;
  calendar_added?: boolean | null;
  price_alert?: boolean | null;
  category_override?: string | null;
  analyzed_at?: string | null;
}
