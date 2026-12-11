import { Card } from 'fumadocs-ui/components/card';
import {
  BookOpen,
  ChartSpline,
  Download,
  Files,
  FileSpreadsheet,
  FileText,
  FileUp,
  Link2,
  type LucideIcon,
  Mail,
  Map,
} from 'lucide-react';
import type { ComponentProps } from 'react';

/** The icons a card can have. */
export const cardIcons: Record<string, LucideIcon> = {
  book: BookOpen,
  chart: ChartSpline,
  download: Download,
  file: FileText,
  files: Files,
  link: Link2,
  mail: Mail,
  map: Map,
  spreadsheet: FileSpreadsheet,
  upload: FileUp,
};

/** A card whose icon is written by name, such as `<Card icon="book" ...>`. */
export function PageCard({ icon, ...props }: Omit<ComponentProps<typeof Card>, 'icon'> & { icon?: string }) {
  const Icon = icon ? cardIcons[icon] : undefined;
  return <Card {...props} icon={Icon && <Icon />} />;
}
