export function maskEmail(email: string, enabled: boolean): string {
  if (!enabled || !email) return email;
  const [user, domain] = email.split('@');
  if (!domain) return '***@***.***';
  const visible = user.slice(0, 2);
  return `${visible}***@${domain}`;
}

export function maskName(name: string, enabled: boolean): string {
  if (!enabled || !name) return name;
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return `${parts[0].slice(0, 2)}***`;
  return `${parts[0]} ${parts[parts.length - 1][0]}. [PII Masked]`;
}

export function maskUrl(url: string | undefined, enabled: boolean): string {
  if (!url) return 'Not listed';
  if (!enabled) return url;
  return url.replace(/\/([^/]+)$/, '/[redacted-id]');
}
