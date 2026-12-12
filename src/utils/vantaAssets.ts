const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261205_';

export function vantaImageUrl(fileId: string, width = 2000): string {
  if (!fileId) return '';
  if (fileId.startsWith('http://') || fileId.startsWith('https://') || fileId.startsWith('/')) {
    return fileId;
  }
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
    `${CDN}${fileId}.png`
  )}&w=${width}&q=85`;
}

export function formatCurrency(amount: number): string {
  return `$ ${Number(amount || 0).toLocaleString('en-US')}`;
}
