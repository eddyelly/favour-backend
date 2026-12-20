/**
 * Groups individual class names ("Grade 4 Blue", "Baby Class Stars") into the
 * level they belong to ("Std 4", "Baby"), in school order, for charts and summaries.
 */
export const classLevel = (classGrade: string): { label: string; order: number } => {
  const c = classGrade.trim();
  if (/^baby/i.test(c)) return { label: 'Baby', order: 0 };
  if (/^middle/i.test(c)) return { label: 'Middle', order: 1 };
  if (/^pre-?unit/i.test(c)) return { label: 'Pre-Unit', order: 2 };

  const std = c.match(/(?:grade|std|standard)\s*(\d)/i);
  if (std) return { label: `Std ${std[1]}`, order: 10 + Number(std[1]) };

  const form = c.match(/form\s*(\d)/i);
  if (form) return { label: `Form ${form[1]}`, order: 20 + Number(form[1]) };

  return { label: c, order: 99 };
};
