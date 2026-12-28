// 그래픽 장치가 한 장면에 쓰는 시간을 잰다. 화면이 초당 몇 번 바뀌는지는 브라우저가 묶어 둘 때가 있어, 잴 수 있으면 이 값을 믿는다
/** 그래픽 장치의 이름 */
export const card = (R) => { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'), s = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); return (/Apple M\d+( \w+)?|NVIDIA[^,(]*|AMD[^,(]*|Intel[^,(]*|Adreno[^,)]*|Mali[^,)]*|SwiftShader/.exec(s)?.[0] || s.slice(0, 40)).trim(); };
export function timer(R) {
  const g = R.getContext(), x = g.getExtension('EXT_disjoint_timer_query_webgl2'), wait = [], got = []; let on = null, n = 0;
  return { /** 여덟 장면에 한 번만 잰다 */ begin() { if (x && !on && wait.length < 4 && n++ % 8 === 0) g.beginQuery(x.TIME_ELAPSED_EXT, (on = g.createQuery())); },
    end() { if (on) { g.endQuery(x.TIME_ELAPSED_EXT); wait.push(on); on = null; } while (wait.length && g.getQueryParameter(wait[0], g.QUERY_RESULT_AVAILABLE)) { const q = wait.shift(), ns = g.getQueryParameter(q, g.QUERY_RESULT); if (!g.getParameter(x.GPU_DISJOINT_EXT) && ns > 0) { got.push(ns / 1e6); if (got.length > 7) got.shift(); } g.deleteQuery(q); } },
    /** 최근 값의 가운뎃값(ms). 아직 모르면 0 */
    ms: () => (got.length < 5 ? 0 : [...got].sort((a, b) => a - b)[got.length >> 1]), clear() { got.length = 0; } };
}
