// samples/fetch-metadata.ts の rejectCrossSite と同じ決まり（通すなら null、断るなら 403 の理由）
function decide(method, site, mode, dest) {
  if (site === undefined) return null;
  if (site === 'same-origin' || site === 'none') return null;
  if (method === 'GET' && mode === 'navigate' && dest === 'document') return null;
  return '別のサイトからのリクエストは受け付けません';
}
